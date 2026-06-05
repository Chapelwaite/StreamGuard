import prisma from '../config/prisma.js';
import { HttpError } from '../middleware/errorHandler.js';
import { normalizeUrl } from '../utils/normalizeUrl.js';
import { runCheckForChannel } from '../services/monitoring.service.js';

const VALID_STATUSES = ['ONLINE', 'OFFLINE', 'DEGRADED', 'UNKNOWN'];
const groupSelect = { select: { id: true, name: true } };

// Ensures the given groupId belongs to req.user. Returns nothing; throws 404 if not.
async function assertGroupOwnership(groupId, userId) {
  if (groupId == null) return;
  const group = await prisma.group.findFirst({
    where: { id: groupId, userId },
    select: { id: true },
  });
  if (!group) {
    throw new HttpError(404, 'Group not found');
  }
}

// GET /api/channels?search,status,groupId,page,limit -> { data, pagination }
export async function list(req, res) {
  const { search, status, groupId } = req.query;

  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  let limit = parseInt(req.query.limit, 10) || 20;
  if (Number.isNaN(limit) || limit < 1) limit = 20;
  if (limit > 100) limit = 100;
  const skip = (page - 1) * limit;

  const where = { userId: req.user.id };

  if (search && String(search).trim()) {
    where.name = { contains: String(search).trim(), mode: 'insensitive' };
  }
  if (status && VALID_STATUSES.includes(String(status).toUpperCase())) {
    where.status = String(status).toUpperCase();
  }
  if (groupId && String(groupId).trim()) {
    where.groupId = String(groupId).trim();
  }

  const [total, channels] = await Promise.all([
    prisma.channel.count({ where }),
    prisma.channel.findMany({
      where,
      include: { group: groupSelect },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return res.json({
    data: channels,
    pagination: { page, limit, total, totalPages },
  });
}

// POST /api/channels -> 201 { channel }
export async function create(req, res) {
  const { name, streamUrl, groupId, logoUrl, notes, checkIntervalSeconds, isActive } = req.body;

  const resolvedGroupId = groupId != null && String(groupId).trim() ? String(groupId).trim() : null;
  await assertGroupOwnership(resolvedGroupId, req.user.id);

  let interval = parseInt(checkIntervalSeconds, 10);
  if (Number.isNaN(interval)) interval = 60;

  const channel = await prisma.channel.create({
    data: {
      userId: req.user.id,
      groupId: resolvedGroupId,
      name: String(name).trim(),
      streamUrl: normalizeUrl(streamUrl),
      logoUrl: logoUrl != null && String(logoUrl).trim() ? String(logoUrl).trim() : null,
      notes: notes != null && String(notes).trim() ? String(notes).trim() : null,
      status: 'UNKNOWN',
      checkIntervalSeconds: interval,
      isActive: typeof isActive === 'boolean' ? isActive : true,
    },
    include: { group: groupSelect },
  });

  return res.status(201).json({ channel });
}

// GET /api/channels/:id -> { channel, checks, incidents }
export async function getOne(req, res) {
  const { id } = req.params;

  const channel = await prisma.channel.findFirst({
    where: { id, userId: req.user.id },
    include: { group: groupSelect },
  });
  if (!channel) {
    throw new HttpError(404, 'Channel not found');
  }

  const [checks, incidents] = await Promise.all([
    prisma.streamCheck.findMany({
      where: { channelId: channel.id },
      orderBy: { checkedAt: 'desc' },
      take: 50,
    }),
    prisma.incident.findMany({
      where: { channelId: channel.id },
      orderBy: { startedAt: 'desc' },
      take: 20,
    }),
  ]);

  return res.json({ channel, checks, incidents });
}

// PUT /api/channels/:id -> { channel }
export async function update(req, res) {
  const { id } = req.params;

  const existing = await prisma.channel.findFirst({
    where: { id, userId: req.user.id },
    select: { id: true },
  });
  if (!existing) {
    throw new HttpError(404, 'Channel not found');
  }

  const data = {};

  if (req.body.name !== undefined) {
    data.name = String(req.body.name).trim();
  }
  if (req.body.streamUrl !== undefined) {
    data.streamUrl = normalizeUrl(req.body.streamUrl);
  }
  if (req.body.logoUrl !== undefined) {
    const v = req.body.logoUrl;
    data.logoUrl = v != null && String(v).trim() ? String(v).trim() : null;
  }
  if (req.body.notes !== undefined) {
    const v = req.body.notes;
    data.notes = v != null && String(v).trim() ? String(v).trim() : null;
  }
  if (req.body.checkIntervalSeconds !== undefined) {
    const interval = parseInt(req.body.checkIntervalSeconds, 10);
    if (!Number.isNaN(interval)) data.checkIntervalSeconds = interval;
  }
  if (req.body.isActive !== undefined) {
    data.isActive = Boolean(req.body.isActive);
  }
  if (req.body.groupId !== undefined) {
    const resolvedGroupId =
      req.body.groupId != null && String(req.body.groupId).trim()
        ? String(req.body.groupId).trim()
        : null;
    await assertGroupOwnership(resolvedGroupId, req.user.id);
    data.groupId = resolvedGroupId;
  }

  const channel = await prisma.channel.update({
    where: { id: existing.id },
    data,
    include: { group: groupSelect },
  });

  return res.json({ channel });
}

// DELETE /api/channels/:id -> { message }
export async function remove(req, res) {
  const { id } = req.params;

  const existing = await prisma.channel.findFirst({
    where: { id, userId: req.user.id },
    select: { id: true },
  });
  if (!existing) {
    throw new HttpError(404, 'Channel not found');
  }

  await prisma.channel.delete({ where: { id: existing.id } });

  return res.json({ message: 'Channel deleted' });
}

// POST /api/channels/:id/check-now -> { check, channel }
export async function checkNow(req, res) {
  const { id } = req.params;

  const existing = await prisma.channel.findFirst({
    where: { id, userId: req.user.id },
  });
  if (!existing) {
    throw new HttpError(404, 'Channel not found');
  }

  const { channel, check } = await runCheckForChannel(existing);

  return res.json({ check, channel });
}
