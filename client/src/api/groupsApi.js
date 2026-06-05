import api from './axios.js';

// GET /api/groups -> { data: Group[] } (each group has channelCount)
export async function list() {
  const { data } = await api.get('/groups');
  return data.data;
}

// POST /api/groups -> { group } (unwrapped to group)
export async function create(payload) {
  const { data } = await api.post('/groups', payload);
  return data.group;
}

// PUT /api/groups/:id -> { group } (unwrapped to group)
export async function update(id, payload) {
  const { data } = await api.put(`/groups/${id}`, payload);
  return data.group;
}

// DELETE /api/groups/:id -> { message }
export async function remove(id) {
  const { data } = await api.delete(`/groups/${id}`);
  return data;
}

export default { list, create, update, remove };
