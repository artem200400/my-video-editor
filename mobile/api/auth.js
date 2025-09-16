import AsyncStorage from '@react-native-async-storage/async-storage';

import { api, setAuth } from './client';

export async function registerApi(body) {
  const { data } = await api.post('/api/auth/register', body);
  return data;
}

export async function loginApi(body) {
  const { data } = await api.post('/api/auth/login', body);
  await AsyncStorage.setItem('token', data.token);
  await AsyncStorage.setItem('userId', data.user._id);
  setAuth(data.token);
  return data;
}
