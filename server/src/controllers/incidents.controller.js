import prisma from '../config/prisma.js';
import { HttpError } from '../middleware/errorHandler.js';

const VALID_TYPES = ['OFFLINE', 'DEGRADED', 'TIMEOUT', 'INVALID_PLAYLIST', 'HTTP_ERROR'];

// GET /api/incidents
// Filters: search (channel name OR message, insensitive), type, isResolved,
// channelId, startDate/endDate (range on startedAt). Paginated. Scoped to the
// authenticated user's channels via the channel relation.
export async function list(req, res) {
  const { search, type, isResolved, channelId, startDate, endDate } = req.query;

  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limitRaw = parseInt(req.query.limit, 10) || 20;
  const limit = Math.min(100, Math.max(1, limitRaw));
  const skip = (page - 1) * limit;

  const where = {
    channel: { userId: req.user.id },
  };

  if (search) {
    where.OR = [
      { message: { contains: search, mode: 'insensitive' } },
      { channel: { is: { userId: req.user.id, name: { contains: search, mode: 'insensitive' } } } },
    ];
  }

  if (type && VALID_TYPES.includes(type)) {
    where.type = type;
  }

  if (isResolved === 'true') {
    where.isResolved = true;
  } else if (isResolved === 'false') {
    where.isResolved = false;
  }

  if (channelId) {
    where.channelId = channelId;
  }

  const startedAtFilter = {};
  if (startDate) {
    const d = new Date(startDate);
    if (!Number.isNaN(d.getTime())) {
      startedAtFilter.gte = d;
    }
  }
  if (endDate) {
    const d = new Date(endDate);
    if (!Number.isNaN(d.getTime())) {
      startedAtFilter.lte = d;
    }
  }
  if (Object.keys(startedAtFilter).length > 0) {
    where.startedAt = startedAtFilter;
  }

  const [total, incidents] = await Promise.all([
    prisma.incident.count({ where }),
    prisma.incident.findMany({
      where,
      include: { channel: { select: { id: true, name: true } } },
      orderBy: { startedAt: 'desc' },
      skip,
      take: limit,
    }),
  ]);

  res.json({
    data: incidents,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  });
}

// GET /api/incidents/:id
export async function getOne(req, res) {
  const incident = await prisma.incident.findFirst({
    where: {
      id: req.params.id,
      channel: { userId: req.user.id },
    },
    include: { channel: { select: { id: true, name: true } } },
  });

  if (!incident) {
    throw new HttpError(404, 'Incident not found');
  }

  res.json({ incident });
}
