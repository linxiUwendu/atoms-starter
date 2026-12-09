<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { listProjects } from '@/api/projects'
import { createScheduledTask, listScheduledTasks, setScheduledTaskEnabled } from '@/api/scheduled-tasks'
import type { ProjectSummary, ScheduledTask } from '@atoms-demo/shared'
import { SCHEDULE_KINDS } from '@atoms-demo/shared'

const tasks = ref<ScheduledTask[]>([])
const projects = ref<ProjectSummary[]>([])
const loading = ref(true)
const error = ref('')
const showForm = ref(false)
const creating = ref(false)

const form = ref({
  projectId: '',
  title: '',
  description: '',
  scheduleKind: SCHEDULE_KINDS[0],
  scheduleValue: '09:00',
})

async function load() {
  loading.value = true
  try {
    const [taskRows, projectRows] = await Promise.all([
      listScheduledTasks(),
      listProjects(),
    ])
    tasks.value = taskRows
    projects.value = projectRows
    if (!form.value.projectId && projectRows[0]) {
      form.value.projectId = projectRows[0].id
    }
  } catch (e) {
    error.value = e instanceof Error ? e.message : '加载失败'
  } finally {
    loading.value = false
  }
}

async function submit() {
  if (!form.value.projectId || !form.value.title.trim()) return
  creating.value = true
  error.value = ''
  try {
    await createScheduledTask({
      projectId: form.value.projectId,
      title: form.value.title.trim(),
      description: form.value.description.trim(),
      scheduleKind: form.value.scheduleKind,
      scheduleValue: form.value.scheduleValue,
    })
    showForm.value = false
    form.value.title = ''
    form.value.description = ''
    await load()
  } catch (e) {
    error.value = e instanceof Error ? e.message : '创建失败'
  } finally {
    creating.value = false
  }
}

async function toggle(task: ScheduledTask) {
  await setScheduledTaskEnabled(task.id, !task.enabled)
  await load()
}

onMounted(load)
</script>

<template>
  <div class="page">
    <header class="page-header">
      <div class="title-row">
        <div>
          <h1>定时任务</h1>
          <p>为项目配置提醒或自动化（演示数据，不执行真实调度）</p>
        </div>
        <button type="button" class="primary" @click="showForm = !showForm">创建</button>
      </div>
    </header>

    <form v-if="showForm" class="form" @submit.prevent="submit">
      <label>
        关联项目
        <select v-model="form.projectId">
          <option v-for="project in projects" :key="project.id" :value="project.id">
            {{ project.title }}
          </option>
        </select>
      </label>
      <label>
        标题
        <input v-model="form.title" type="text" placeholder="例如：每日巡检生成结果" required />
      </label>
      <label>
        说明
        <input v-model="form.description" type="text" />
      </label>
      <label>
        频率
        <select v-model="form.scheduleKind">
          <option v-for="kind in SCHEDULE_KINDS" :key="kind" :value="kind">{{ kind }}</option>
        </select>
      </label>
      <label>
        时间/表达式
        <input v-model="form.scheduleValue" type="text" />
      </label>
      <button type="submit" class="primary" :disabled="creating">{{ creating ? '保存中…' : '保存' }}</button>
    </form>

    <p v-if="error" class="error">{{ error }}</p>
    <p v-else-if="loading" class="muted">加载中…</p>

    <section v-else-if="tasks.length === 0" class="empty">
      <p>暂无任务。创建后可关联到项目，用于演示 Atoms 风格的运营自动化入口。</p>
    </section>

    <ul v-else class="list">
      <li v-for="task in tasks" :key="task.id">
        <div>
          <strong>{{ task.title }}</strong>
          <p>{{ task.projectTitle }} · {{ task.scheduleKind }} @ {{ task.scheduleValue }}</p>
        </div>
        <button type="button" class="ghost" @click="toggle(task)">
          {{ task.enabled ? '已启用' : '已暂停' }}
        </button>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.page {
  padding: 1.5rem 1.75rem 2rem;
}

.title-row {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  align-items: flex-start;
}

.page-header h1 {
  margin: 0;
  font-size: 1.6rem;
}

.page-header p {
  margin: 0.35rem 0 0;
  color: var(--atoms-muted);
}

.form {
  margin: 1rem 0;
  padding: 1rem;
  border: 1px solid var(--atoms-border);
  border-radius: 14px;
  display: grid;
  gap: 0.65rem;
  max-width: 520px;
}

label {
  display: grid;
  gap: 0.3rem;
  font-size: 0.85rem;
  color: var(--atoms-muted);
}

input,
select {
  padding: 0.45rem 0.6rem;
  border-radius: 8px;
  border: 1px solid var(--atoms-border);
  background: #0d1324;
  color: inherit;
}

.primary {
  background: var(--atoms-accent);
  color: white;
  border: none;
  border-radius: 10px;
  padding: 0.45rem 0.85rem;
  cursor: pointer;
}

.list {
  list-style: none;
  margin: 1rem 0 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.list li {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  align-items: center;
  border: 1px solid var(--atoms-border);
  border-radius: 12px;
  padding: 0.75rem 1rem;
  background: #10182b;
}

.list p {
  margin: 0.2rem 0 0;
  color: var(--atoms-muted);
  font-size: 0.85rem;
}

.ghost {
  border: 1px solid var(--atoms-border);
  background: transparent;
  color: var(--atoms-text);
  border-radius: 8px;
  padding: 0.35rem 0.65rem;
  cursor: pointer;
}

.empty {
  margin-top: 2rem;
  color: var(--atoms-muted);
  text-align: center;
}

.error {
  color: #ff9b9b;
}
.muted {
  color: var(--atoms-muted);
}
</style>