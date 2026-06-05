// StreamGuard Prisma seed script
// Idempotent: safe to re-run. Recreates the demo user's data from scratch.
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const DEMO_EMAIL = 'demo@streamguard.dev';

// Public, legal HLS test streams + a couple of intentionally-broken placeholders.
const STREAMS = {
  mux: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
  muxPts: 'https://test-streams.mux.dev/pts_shift/master.m3u8',
  tearsOfSteel:
    'https://demo.unified-streaming.com/k8s/features/stable/video/tears-of-steel/tears-of-steel.ism/.m3u8',
  bigBuckBunny:
    'https://multiplatform-f.akamaihd.net/i/multi/will/bunny/big_buck_bunny_,640x360_400,640x360_700,640x360_1000,950x540_1500,.mp4.csmil/master.m3u8',
  sintel: 'https://bitdash-a.akamaihd.net/content/sintel/hls/playlist.m3u8',
  offline: 'https://example.com/offline/stream.m3u8',
  http503: 'https://httpstat.us/503',
};

const MIN = 60 * 1000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

function minutesAgo(mins) {
  return new Date(Date.now() - mins * MIN);
}

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

async function cleanupDemoData() {
  const existing = await prisma.user.findUnique({
    where: { email: DEMO_EMAIL },
    select: { id: true },
  });
  if (!existing) return;

  const userId = existing.id;
  const channels = await prisma.channel.findMany({
    where: { userId },
    select: { id: true },
  });
  const channelIds = channels.map((c) => c.id);

  // Delete in FK-safe order: children of channels first, then channels,
  // then groups / settings, then the user.
  if (channelIds.length > 0) {
    await prisma.incident.deleteMany({ where: { channelId: { in: channelIds } } });
    await prisma.streamCheck.deleteMany({ where: { channelId: { in: channelIds } } });
  }
  await prisma.channel.deleteMany({ where: { userId } });
  await prisma.group.deleteMany({ where: { userId } });
  await prisma.userSettings.deleteMany({ where: { userId } });
  await prisma.user.delete({ where: { id: userId } });
}

async function main() {
  console.log('Seeding StreamGuard demo data...');

  await cleanupDemoData();

  // --- User + settings -----------------------------------------------------
  const passwordHash = bcrypt.hashSync('password123', 10);
  const user = await prisma.user.create({
    data: {
      fullName: 'Demo Operator',
      email: DEMO_EMAIL,
      passwordHash,
      settings: {
        create: {
          defaultCheckIntervalSeconds: 60,
          timeoutSeconds: 8,
          degradedThresholdMs: 3000,
        },
      },
    },
  });
  console.log(`Created demo user: ${user.email}`);

  // --- Groups --------------------------------------------------------------
  const groupData = [
    { name: 'News', description: '24/7 news and live broadcast channels.' },
    { name: 'Sports', description: 'Live sports and event streams.' },
    { name: 'Movies', description: 'On-demand and feature film streams.' },
    { name: 'Test Streams', description: 'Public HLS test sources and diagnostics.' },
  ];
  const groups = {};
  for (const g of groupData) {
    const created = await prisma.group.create({
      data: { userId: user.id, name: g.name, description: g.description },
    });
    groups[g.name] = created;
  }
  console.log(`Created ${Object.keys(groups).length} groups`);

  // --- Channels ------------------------------------------------------------
  const now = new Date();
  const channelSpecs = [
    {
      name: 'Global News HD',
      streamUrl: STREAMS.mux,
      group: 'News',
      status: 'ONLINE',
      uptimePercent: 99.4,
      lastResponseTimeMs: 240,
      lastOnlineAt: minutesAgo(1),
      lastError: null,
      checkIntervalSeconds: 60,
      logoUrl: 'https://dummyimage.com/120x120/1f2937/ffffff&text=News',
      notes: 'Primary news feed.',
    },
    {
      name: 'World Report Live',
      streamUrl: STREAMS.muxPts,
      group: 'News',
      status: 'DEGRADED',
      uptimePercent: 92.1,
      lastResponseTimeMs: 3450,
      lastOnlineAt: minutesAgo(2),
      lastError: 'Response time above degraded threshold',
      checkIntervalSeconds: 90,
      logoUrl: 'https://dummyimage.com/120x120/374151/ffffff&text=World',
      notes: 'Occasional latency spikes.',
    },
    {
      name: 'Champions Sports',
      streamUrl: STREAMS.bigBuckBunny,
      group: 'Sports',
      status: 'ONLINE',
      uptimePercent: 98.7,
      lastResponseTimeMs: 410,
      lastOnlineAt: minutesAgo(1),
      lastError: null,
      checkIntervalSeconds: 60,
      logoUrl: 'https://dummyimage.com/120x120/065f46/ffffff&text=Sport',
      notes: null,
    },
    {
      name: 'Arena Replay',
      streamUrl: STREAMS.http503,
      group: 'Sports',
      status: 'OFFLINE',
      uptimePercent: 41.2,
      lastResponseTimeMs: null,
      lastOnlineAt: minutesAgo(310),
      lastError: 'HTTP 503 Service Unavailable',
      checkIntervalSeconds: 120,
      logoUrl: 'https://dummyimage.com/120x120/7f1d1d/ffffff&text=Arena',
      notes: 'Upstream returning 503.',
    },
    {
      name: 'CineMax Premiere',
      streamUrl: STREAMS.tearsOfSteel,
      group: 'Movies',
      status: 'ONLINE',
      uptimePercent: 97.9,
      lastResponseTimeMs: 520,
      lastOnlineAt: minutesAgo(2),
      lastError: null,
      checkIntervalSeconds: 90,
      logoUrl: 'https://dummyimage.com/120x120/4c1d95/ffffff&text=Cine',
      notes: null,
    },
    {
      name: 'Indie Film Channel',
      streamUrl: STREAMS.sintel,
      group: 'Movies',
      status: 'UNKNOWN',
      uptimePercent: 0,
      lastResponseTimeMs: null,
      lastOnlineAt: null,
      lastError: null,
      checkIntervalSeconds: 120,
      logoUrl: 'https://dummyimage.com/120x120/831843/ffffff&text=Indie',
      notes: 'Recently added, not yet checked.',
    },
    {
      name: 'Test Stream Alpha',
      streamUrl: STREAMS.mux,
      group: 'Test Streams',
      status: 'ONLINE',
      uptimePercent: 99.9,
      lastResponseTimeMs: 180,
      lastOnlineAt: minutesAgo(1),
      lastError: null,
      checkIntervalSeconds: 60,
      logoUrl: 'https://dummyimage.com/120x120/0f766e/ffffff&text=Alpha',
      notes: 'Reference HLS source.',
    },
    {
      name: 'Test Stream Offline',
      streamUrl: STREAMS.offline,
      group: 'Test Streams',
      status: 'OFFLINE',
      uptimePercent: 0,
      lastResponseTimeMs: null,
      lastOnlineAt: null,
      lastError: 'getaddrinfo ENOTFOUND / playlist not reachable',
      checkIntervalSeconds: 120,
      logoUrl: 'https://dummyimage.com/120x120/1f2937/ffffff&text=Off',
      notes: 'Intentionally broken to demonstrate OFFLINE state.',
    },
  ];

  const channels = [];
  for (const spec of channelSpecs) {
    const created = await prisma.channel.create({
      data: {
        userId: user.id,
        groupId: groups[spec.group].id,
        name: spec.name,
        streamUrl: spec.streamUrl,
        logoUrl: spec.logoUrl,
        status: spec.status,
        isActive: true,
        checkIntervalSeconds: spec.checkIntervalSeconds,
        lastCheckedAt: spec.status === 'UNKNOWN' ? null : now,
        lastOnlineAt: spec.lastOnlineAt,
        lastError: spec.lastError,
        lastResponseTimeMs: spec.lastResponseTimeMs,
        uptimePercent: spec.uptimePercent,
        notes: spec.notes,
      },
    });
    channels.push(created);
  }
  console.log(`Created ${channels.length} channels`);

  // --- StreamChecks --------------------------------------------------------
  // Spread checks across channels over the past ~24h. Mostly ONLINE with some
  // OFFLINE/DEGRADED. UNKNOWN channels get no checks (never checked yet).
  const checkRows = [];
  for (const ch of channels) {
    if (ch.status === 'UNKNOWN') continue;

    const samples = randInt(4, 7);
    for (let i = 0; i < samples; i++) {
      // Increasing minutes back into the past, spread across ~24h.
      const mins = Math.round((i + 1) * (1440 / (samples + 1))) + randInt(0, 20);
      const checkedAt = minutesAgo(mins);

      let status;
      let playlistValid;
      let responseTimeMs;
      let httpStatus;
      let errorMessage = null;

      if (ch.status === 'OFFLINE') {
        // Mostly offline, with a rare past online sample.
        if (Math.random() < 0.2) {
          status = 'ONLINE';
          playlistValid = true;
          responseTimeMs = randInt(300, 900);
          httpStatus = 200;
        } else {
          status = 'OFFLINE';
          playlistValid = false;
          responseTimeMs = null;
          httpStatus = ch.streamUrl === STREAMS.http503 ? 503 : null;
          errorMessage =
            httpStatus === 503 ? 'HTTP 503 Service Unavailable' : 'Stream unreachable';
        }
      } else if (ch.status === 'DEGRADED') {
        if (Math.random() < 0.5) {
          status = 'DEGRADED';
          playlistValid = true;
          responseTimeMs = randInt(3100, 5200);
          httpStatus = 200;
          errorMessage = 'Response time above degraded threshold';
        } else {
          status = 'ONLINE';
          playlistValid = true;
          responseTimeMs = randInt(400, 1200);
          httpStatus = 200;
        }
      } else {
        // ONLINE channels: mostly ONLINE, occasional degraded blip.
        if (Math.random() < 0.15) {
          status = 'DEGRADED';
          playlistValid = true;
          responseTimeMs = randInt(3100, 4200);
          httpStatus = 200;
          errorMessage = 'Response time above degraded threshold';
        } else {
          status = 'ONLINE';
          playlistValid = true;
          responseTimeMs = randInt(150, 800);
          httpStatus = 200;
        }
      }

      checkRows.push({
        channelId: ch.id,
        status,
        responseTimeMs,
        httpStatus,
        errorMessage,
        playlistValid,
        checkedAt,
      });
    }
  }

  await prisma.streamCheck.createMany({ data: checkRows });
  console.log(`Created ${checkRows.length} stream checks`);

  // --- Incidents -----------------------------------------------------------
  const offlineChannel = channels.find((c) => c.name === 'Test Stream Offline');
  const http503Channel = channels.find((c) => c.name === 'Arena Replay');
  const degradedChannel = channels.find((c) => c.name === 'World Report Live');
  const onlineChannel = channels.find((c) => c.name === 'Global News HD');

  const incidentRows = [
    {
      channelId: offlineChannel.id,
      type: 'OFFLINE',
      message: 'Stream is offline: playlist not reachable.',
      startedAt: new Date(Date.now() - 4 * HOUR),
      endedAt: null,
      isResolved: false,
    },
    {
      channelId: http503Channel.id,
      type: 'HTTP_ERROR',
      message: 'Upstream returned HTTP 503 Service Unavailable.',
      startedAt: new Date(Date.now() - 5 * HOUR),
      endedAt: null,
      isResolved: false,
    },
    {
      channelId: degradedChannel.id,
      type: 'DEGRADED',
      message: 'Response time consistently above degraded threshold.',
      startedAt: new Date(Date.now() - 2 * HOUR),
      endedAt: null,
      isResolved: false,
    },
    {
      channelId: onlineChannel.id,
      type: 'OFFLINE',
      message: 'Temporary outage detected and recovered.',
      startedAt: new Date(Date.now() - DAY - 2 * HOUR),
      endedAt: new Date(Date.now() - DAY + 1 * HOUR),
      isResolved: true,
    },
  ];

  for (const inc of incidentRows) {
    await prisma.incident.create({ data: inc });
  }
  console.log(`Created ${incidentRows.length} incidents`);

  console.log('---------------------------------------------');
  console.log('Seed complete.');
  console.log(`  User:     ${DEMO_EMAIL} / password123`);
  console.log(`  Groups:   ${Object.keys(groups).length}`);
  console.log(`  Channels: ${channels.length}`);
  console.log(`  Checks:   ${checkRows.length}`);
  console.log(`  Incidents:${incidentRows.length}`);
  console.log('---------------------------------------------');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
