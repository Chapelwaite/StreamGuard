import api from './axios.js';

// GET /api/incidents -> { data, pagination }
export async function list(params = {}) {
  const { data } = await api.get('/incidents', { params });
  return data;
}

// GET /api/incidents/:id -> { incident } (unwrapped to incident)
export async function get(id) {
  const { data } = await api.get(`/incidents/${id}`);
  return data.incident;
}

export default { list, get };
