import { apiRequest } from './client';

export function fetchTasks({ token, status, page, pageSize }) {
  const params = new URLSearchParams();
  if (status && status !== 'all') {
    params.set('status', status);
  }
  params.set('page', String(page));
  params.set('pageSize', String(pageSize));

  return apiRequest(`/tasks?${params.toString()}`, {
    token,
  });
}

export function createTask({ token, payload }) {
  return apiRequest('/tasks', {
    method: 'POST',
    token,
    body: payload,
  });
}

export function updateTask({ token, taskId, payload }) {
  return apiRequest(`/tasks/${taskId}`, {
    method: 'PATCH',
    token,
    body: payload,
  });
}

export function deleteTask({ token, taskId }) {
  return apiRequest(`/tasks/${taskId}`, {
    method: 'DELETE',
    token,
  });
}
