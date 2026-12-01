import { request } from './http';

export const listWorkspaces = () => request('/workspaces');
export const getWorkspace = (id) => request(`/workspaces/${id}`);
export const createWorkspace = (data) => request('/workspaces', { method: 'POST', body: data });
export const updateWorkspace = (id, data) =>
  request(`/workspaces/${id}`, { method: 'PUT', body: data });
export const deleteWorkspace = (id) => request(`/workspaces/${id}`, { method: 'DELETE' });