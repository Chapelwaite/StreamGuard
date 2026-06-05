import api from './axios.js';

// POST /api/auth/register -> { token, user }
export async function register(payload) {
  const { data } = await api.post('/auth/register', payload);
  return data;
}

// POST /api/auth/login -> { token, user }
export async function login(payload) {
  const { data } = await api.post('/auth/login', payload);
  return data;
}

// GET /api/auth/me -> { user }
export async function me() {
  const { data } = await api.get('/auth/me');
  return data.user;
}

export default { register, login, me };
