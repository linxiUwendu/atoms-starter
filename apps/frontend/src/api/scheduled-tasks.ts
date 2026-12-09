import { API_ROUTES } from '@atoms-demo/shared'
import type { CreateScheduledTaskPayload, ScheduledTask } from '@atoms-demo/shared'
import { apiFetch } from './http'

export function listScheduledTasks() {
  return apiFetch<ScheduledTask[]>(API_ROUTES.scheduledTasks)
}

export function createScheduledTask(payload: CreateScheduledTaskPayload) {
  return apiFetch<ScheduledTask>(API_ROUTES.scheduledTasks, {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function setScheduledTaskEnabled(id: string, enabled: boolean) {
  return apiFetch<ScheduledTask>(`${API_ROUTES.scheduledTask(id)}/enabled`, {
    method: 'PATCH',
    body: JSON.stringify({ enabled }),
  })
}