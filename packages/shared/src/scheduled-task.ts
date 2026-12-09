export const SCHEDULE_KINDS = ['daily', 'once', 'weekly'] as const

export type ScheduleKind = (typeof SCHEDULE_KINDS)[number]

export interface ScheduledTask {
  id: string
  projectId: string
  projectTitle?: string
  title: string
  description: string
  scheduleKind: ScheduleKind
  scheduleValue: string
  enabled: boolean
  lastRunAt: string | null
  createdAt: string
}

export interface CreateScheduledTaskPayload {
  projectId: string
  title: string
  description?: string
  scheduleKind: ScheduleKind
  scheduleValue: string
}