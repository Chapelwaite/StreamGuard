import cron from 'node-cron';
import prisma from '../config/prisma.js';
import { runCheckForChannel } from '../services/monitoring.service.js';

// Module-level re-entrancy guard so overlapping ticks never run concurrently.
let isRunning = false;

/**
 * Determine whether a channel is due for a check.
 * Due when it has never been checked, or when the elapsed seconds since the
 * last check are >= its configured check interval.
 *
 * @param {Object} channel
 * @param {Date} now
 * @returns {boolean}
 */
function isDue(channel, now) {
  if (!channel.lastCheckedAt) {
    return true;
  }
  const elapsedSeconds = (now.getTime() - new Date(channel.lastCheckedAt).getTime()) / 1000;
  return elapsedSeconds >= channel.checkIntervalSeconds;
}

/**
 * Start the every-minute monitoring cron job.
 * Returns the scheduled task.
 *
 * @returns {import('node-cron').ScheduledTask}
 */
export function startMonitoringJob() {
  console.log('[monitor] Stream monitoring job started (runs every minute).');

  const task = cron.schedule('* * * * *', async () => {
    if (isRunning) {
      return;
    }
    isRunning = true;

    try {
      const now = new Date();
      const activeChannels = await prisma.channel.findMany({
        where: { isActive: true },
      });

      const dueChannels = activeChannels.filter((channel) => isDue(channel, now));

      for (const channel of dueChannels) {
        try {
          await runCheckForChannel(channel);
        } catch (err) {
          console.error(`[monitor] Check failed for channel ${channel.id}:`, err.message);
          // continue with the remaining channels
        }
      }
    } catch (err) {
      console.error('[monitor] Monitoring tick failed:', err.message);
    } finally {
      isRunning = false;
    }
  });

  return task;
}
