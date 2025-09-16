import axios from 'axios';

// ← ПІДСТАВ свій IP ПК у тій же Wi-Fi мережі, не localhost!
import axios from 'axios';

export const api = axios.create({
  baseURL: 'http://192.168.10.177:8081/api', // 👈 твій IPv4 з Wi-Fi
});

export const setAuth = (token) => {
  if (token) api.defaults.headers.common.Authorization = `Bearer ${token}`;
  else delete api.defaults.headers.common.Authorization;
};
