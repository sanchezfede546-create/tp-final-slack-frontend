import { request } from './http';

export const listMessages = (channelId) => request(`/messages?channel=${channelId}`);
export const createMessage = (data) => request('/messages', { method: 'POST', body: data });
export const updateMessage = (id, data) => request(`/messages/${id}`, { method: 'PUT', body: data });
export const deleteMessage = (id) => request(`/messages/${id}`, { method: 'DELETE' }); 