import api from './axios.js';

// GET /api/dashboard/stats -> stats object
export async function stats() {
  const { data } = await api.get('/dashboard/stats');
  return data;
}

// GET /api/dashboard/charts -> charts object
export async function charts() {
  const { data } = await api.get('/dashboard/charts');
  return data;
}

export default { stats, charts };
