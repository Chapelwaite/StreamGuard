import prisma from '../config/prisma.js';
import { toCsv } from '../services/csv.service.js';

const CSV_COLUMNS = [
  { key: 'date', header: 'Date' },
  { key: 'channel', header: 'Channel' },
  { key: 'group', header: 'Group' },
  { key: 'streamUrl', header: 'Stream URL' },
  { key: 'status', header: 'Status' },
  { key: 'responseTime', header: 'Response Time' },
  { key: 'httpStatus', header: 'HTTP Status' },
  { key: 'errorMessage', header: 'Error Message' },
  { key: 'playlistValid', header: 'Playlist Valid' },
];

// GET /api/reports/export/csv
// Exports StreamCheck rows (joined to channel + group) for the user's channels,
// filtered by date range, channelId, and groupId.
export async function exportCsv(req, res) {
  const { startDate, endDate, channelId, groupId } = req.query;

  // Scope every check to the authenticated user's channels.
  const channelFilter = { userId: req.user.id };
  if (channelId) {
    channelFilter.id = channelId;
  }
  if (groupId) {
    channelFilter.groupId = groupId;
  }

  const where = { channel: channelFilter };

  const checkedAtFilter = {};
  if (startDate) {
    const d = new Date(startDate);
    if (!Number.isNaN(d.getTime())) {
      checkedAtFilter.gte = d;
    }
  }
  if (endDate) {
    const d = new Date(endDate);
    if (!Number.isNaN(d.getTime())) {
      checkedAtFilter.lte = d;
    }
  }
  if (Object.keys(checkedAtFilter).length > 0) {
    where.checkedAt = checkedAtFilter;
  }

  const checks = await prisma.streamCheck.findMany({
    where,
    include: {
      channel: {
        select: {
          name: true,
          streamUrl: true,
          group: { select: { name: true } },
        },
      },
    },
    orderBy: { checkedAt: 'desc' },
  });

  const rows = checks.map((check) => ({
    date: check.checkedAt ? new Date(check.checkedAt).toISOString() : '',
    channel: check.channel?.name ?? '',
    group: check.channel?.group?.name ?? '',
    streamUrl: check.channel?.streamUrl ?? '',
    status: check.status,
    responseTime: check.responseTimeMs ?? '',
    httpStatus: check.httpStatus ?? '',
    errorMessage: check.errorMessage ?? '',
    playlistValid: check.playlistValid ? 'true' : 'false',
  }));

  const csv = toCsv(rows, CSV_COLUMNS);

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="streamguard-report.csv"');
  res.send(csv);
}
