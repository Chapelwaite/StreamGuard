import prisma from '../config/prisma.js';
import { env } from '../config/env.js';
import { checkStream } from './streamCheck.service.js';

/**
 * Recalculate a channel's uptime percentage from its last 100 checks.
 * uptimePercent = (ONLINE checks / total checks) * 100, rounded to 1 decimal.
 * Returns 0 when there are no checks.
 *
 * @param {string} channelId
 * @returns {Promise<number>}
 */
export async function recalculateUptime(channelId) {
  const checks = await prisma.streamCheck.findMany({
    where: { channelId },
    orderBy: { checkedAt: 'desc' },
    take: 100,
    select: { status: true },
  });

  if (checks.length === 0) {
    return 0;
  }

  const onlineCount = checks.filter((c) => c.status === 'ONLINE').length;
  const percent = (onlineCount / checks.length) * 100;
  return Math.round(percent * 10) / 10;
}

/**
 * Run a stream check for a single channel, persisting the check, updating the
 * channel state, and opening/resolving incidents accordingly.
 *
 * @param {Object} channel - A Channel row (must include id, userId, streamUrl).
 * @returns {Promise<{ channel: Object, check: Object }>}
 */
export async function runCheckForChannel(channel) {
  // 1. Load settings for the owning user (fallback to env defaults).
  const userSettings = await prisma.userSettings.findUnique({
    where: { userId: channel.userId },
  });

  const settings = userSettings ?? {
    defaultCheckIntervalSeconds: 60,
    timeoutSeconds: env.defaultTimeoutSeconds,
    degradedThresholdMs: env.defaultDegradedThresholdMs,
  };

  // 2. Perform the actual stream check.
  const result = await checkStream({
    streamUrl: channel.streamUrl,
    timeoutSeconds: settings.timeoutSeconds,
    degradedThresholdMs: settings.degradedThresholdMs,
  });

  const now = new Date();

  // 3. Persist the StreamCheck row.
  const check = await prisma.streamCheck.create({
    data: {
      channelId: channel.id,
      status: result.status,
      responseTimeMs: result.responseTimeMs,
      httpStatus: result.httpStatus,
      errorMessage: result.errorMessage,
      playlistValid: result.playlistValid,
      checkedAt: now,
    },
  });

  // 4. Recompute uptime including the new check.
  const uptimePercent = await recalculateUptime(channel.id);

  // 5. Update the channel state.
  const channelUpdate = {
    status: result.status,
    lastCheckedAt: now,
    lastResponseTimeMs: result.responseTimeMs,
    lastError: result.errorMessage,
    uptimePercent,
  };
  if (result.status === 'ONLINE') {
    channelUpdate.lastOnlineAt = now;
  }

  // 6. Incident transitions.
  const openIncidents = await prisma.incident.findMany({
    where: { channelId: channel.id, isResolved: false },
  });

  if (result.status === 'OFFLINE' || result.status === 'DEGRADED') {
    let hasMatchingOpenIncident;
    if (result.status === 'DEGRADED') {
      // Only treat an existing open DEGRADED incident as a match.
      hasMatchingOpenIncident = openIncidents.some((i) => i.type === 'DEGRADED');
    } else {
      // OFFLINE family: any open non-DEGRADED incident is a match.
      hasMatchingOpenIncident = openIncidents.some((i) => i.type !== 'DEGRADED');
    }

    if (!hasMatchingOpenIncident) {
      await prisma.incident.create({
        data: {
          channelId: channel.id,
          type: result.incidentType,
          message: result.errorMessage || result.status,
          startedAt: now,
          isResolved: false,
        },
      });
    }
  } else if (result.status === 'ONLINE') {
    // Resolve all unresolved incidents for this channel.
    if (openIncidents.length > 0) {
      await prisma.incident.updateMany({
        where: { channelId: channel.id, isResolved: false },
        data: { endedAt: now, isResolved: true },
      });
    }
  }

  const updatedChannel = await prisma.channel.update({
    where: { id: channel.id },
    data: channelUpdate,
    include: { group: true },
  });

  // 7. Return the fresh channel (with group) and the created check.
  return { channel: updatedChannel, check };
}
