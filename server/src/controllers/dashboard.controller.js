import { getDashboardStats, getDashboardCharts } from '../services/analytics.service.js';

// GET /api/dashboard/stats
export async function stats(req, res) {
  const data = await getDashboardStats(req.user.id);
  res.json(data);
}

// GET /api/dashboard/charts
export async function charts(req, res) {
  const data = await getDashboardCharts(req.user.id);
  res.json(data);
}
