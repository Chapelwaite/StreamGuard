import prisma from '../config/prisma.js';
import { HttpError } from '../middleware/errorHandler.js';

// GET /api/groups -> { data: [{ ...group, channelCount }] }
export async function list(req, res) {
  const groups = await prisma.group.findMany({
    where: { userId: req.user.id },
    orderBy: { createdAt: 'desc' },
    include: {
      _count: { select: { channels: true } },
    },
  });

  const data = groups.map((g) => {
    const { _count, ...group } = g;
    return { ...group, channelCount: _count.channels };
  });

  return res.json({ data });
}

// POST /api/groups -> 201 { group }
export async function create(req, res) {
  const { name, description } = req.body;

  const group = await prisma.group.create({
    data: {
      userId: req.user.id,
      name: name.trim(),
      description: description != null ? String(description).trim() || null : null,
    },
  });

  return res.status(201).json({ group });
}

// PUT /api/groups/:id -> { group }
export async function update(req, res) {
  const { id } = req.params;

  const existing = await prisma.group.findFirst({
    where: { id, userId: req.user.id },
  });
  if (!existing) {
    throw new HttpError(404, 'Group not found');
  }

  const data = {};
  if (req.body.name !== undefined) {
    data.name = String(req.body.name).trim();
  }
  if (req.body.description !== undefined) {
    const desc = req.body.description;
    data.description = desc != null ? String(desc).trim() || null : null;
  }

  const group = await prisma.group.update({
    where: { id: existing.id },
    data,
  });

  return res.json({ group });
}

// DELETE /api/groups/:id -> { message }
export async function remove(req, res) {
  const { id } = req.params;

  const existing = await prisma.group.findFirst({
    where: { id, userId: req.user.id },
  });
  if (!existing) {
    throw new HttpError(404, 'Group not found');
  }

  await prisma.group.delete({ where: { id: existing.id } });

  return res.json({ message: 'Group deleted' });
}
