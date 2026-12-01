import { request } from './http';

export const listChannels = (workspaceId) => request(`/channels?workspace=${workspaceId}`);
export const getChannel = (id) => request(`/channels/${id}`);
export const createChannel = (data) => request('/channels', { method: 'POST', body: data });
export const updateChannel = (id, data) => request(`/channels/${id}`, { method: 'PUT', body: data });
export const deleteChannel = (id) => request(`/channels/${id}`, { method: 'DELETE' });