import api from './axios.js';

// GET /api/channels -> { data, pagination }
export async function list(params = {}) {
  const { data } = await api.get('/channels', { params });
  return data;
}

// GET /api/channels/:id -> { channel, checks, incidents }
export async function get(id) {
  const { data } = await api.get(`/channels/${id}`);
  return data;
}

// POST /api/channels -> { channel } (unwrapped to channel)
export async function create(payload) {
  const { data } = await api.post('/channels', payload);
  return data.channel;
}

// PUT /api/channels/:id -> { channel } (unwrapped to channel)
export async function update(id, payload) {
  const { data } = await api.put(`/channels/${id}`, payload);
  return data.channel;
}

// DELETE /api/channels/:id -> { message }
export async function remove(id) {
  const { data } = await api.delete(`/channels/${id}`);
  return data;
}

// POST /api/channels/:id/check -> { check, channel }
export async function checkNow(id) {
  const { data } = await api.post(`/channels/${id}/check`);
  return data;
}

export default { list, get, create, update, remove, checkNow };
