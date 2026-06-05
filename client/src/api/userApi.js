import api from './axios.js';

// GET /api/user/settings -> { settings } (unwrapped to settings)
export async function getSettings() {
  const { data } = await api.get('/user/settings');
  return data.settings;
}

// PUT /api/user/settings -> { settings } (unwrapped to settings)
export async function updateSettings(payload) {
  const { data } = await api.put('/user/settings', payload);
  return data.settings;
}

// PUT /api/user/profile -> { user } (unwrapped to user)
export async function updateProfile(payload) {
  const { data } = await api.put('/user/profile', payload);
  return data.user;
}

// PUT /api/user/password -> { message }
export async function updatePassword(payload) {
  const { data } = await api.put('/user/password', payload);
  return data;
}

export default { getSettings, updateSettings, updateProfile, updatePassword };
