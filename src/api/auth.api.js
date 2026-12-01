import { request } from './http';

export const registerUser = (data) =>
  request('/auth/register', { method: 'POST', body: data, auth: false });

export const loginUser = (data) =>
  request('/auth/login', { method: 'POST', body: data, auth: false });

export const getMe = () => request('/auth/me');