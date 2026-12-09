import { createRouter, createWebHistory } from 'vue-router'
import AppShell from '../layouts/AppShell.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/p/:id',
      redirect: (to) => `/projects/${to.params.id as string}`,
    },
    {
      path: '/',
      component: AppShell,
      children: [
        {
          path: '',
          name: 'home',
          component: () => import('../views/HomeView.vue'),
        },
        {
          path: 'resources',
          name: 'resources',
          component: () => import('../views/ResourcesView.vue'),
        },
        {
          path: 'projects',
          name: 'projects',
          component: () => import('../views/ProjectsView.vue'),
        },
        {
          path: 'projects/:id',
          name: 'project-build',
          component: () => import('../views/ProjectWorkspaceView.vue'),
        },
        {
          path: 'scheduled-tasks',
          name: 'scheduled-tasks',
          component: () => import('../views/ScheduledTasksView.vue'),
        },
      ],
    },
  ],
})

export default router