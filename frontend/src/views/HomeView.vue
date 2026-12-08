<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { createProject, getProject } from '@/api/projects'
import { getRecentProjectIds, rememberProjectId } from '@/composables/useRecentProjects'
import type { Project } from '@/types/project'

const router = useRouter()

const title = ref('我的 Atoms Demo 应用')
const idea = ref('')
const creating = ref(false)
const error = ref('')
const recent = ref<Project[]>([])

async function loadRecent() {
  const ids = getRecentProjectIds()
  const projects = await Promise.all(
    ids.map(async (id) => {
      try {
        return await getProject(id)
      } catch {
        return null
      }
    }),
  )
  recent.value = projects.filter((item): item is Project => item !== null)
}

async function startProject() {
  creating.value = true
  error.value = ''
  try {
    const project = await createProject({
      title: title.value.trim() || undefined,
      initialMessage: idea.value.trim() || undefined,
    })
    rememberProjectId(project.id)
    await router.push({ name: 'project', params: { id: project.id } })
  } catch (e) {
    error.value = e instanceof Error ? e.message : '创建失败'
  } finally {
    creating.value = false
  }
}

function openProject(id: string) {
  void router.push({ name: 'project', params: { id } })
}

onMounted(() => {
  void loadRecent()
})
</script>

<template>
  <div class="home">
    <section class="hero">
      <p class="eyebrow">Atoms Demo</p>
      <h1>用智能体驱动，把想法变成可运行的网页应用</h1>
      <p class="lead">
        创建项目后即可进入工作台（/p/:id），对话与项目数据会写入 SQLite，刷新不丢失。
      </p>
    </section>

    <section class="card">
      <h2>新建项目</h2>
      <label>
        项目名称
        <input v-model="title" type="text" placeholder="未命名应用" />
      </label>
      <label>
        初始想法（可选）
        <textarea
          v-model="idea"
          rows="4"
          placeholder="例如：SaaS 订阅看板，展示 MRR 与活跃用户…"
        />
      </label>
      <p v-if="error" class="error">{{ error }}</p>
      <button type="button" class="primary" :disabled="creating" @click="startProject">
        {{ creating ? '创建中…' : '创建并进入工作台' }}
      </button>
    </section>

    <section v-if="recent.length > 0" class="card">
      <h2>最近项目</h2>
      <ul>
        <li v-for="project in recent" :key="project.id">
          <button type="button" class="link" @click="openProject(project.id)">
            {{ project.title }}
          </button>
          <span class="muted">{{ new Date(project.updatedAt).toLocaleString() }}</span>
        </li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
.home {
  max-width: 720px;
  margin: 0 auto;
  padding: 2.5rem 1.25rem 4rem;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.hero h1 {
  margin: 0.35rem 0 0.75rem;
  font-size: clamp(1.6rem, 4vw, 2.2rem);
  line-height: 1.2;
}

.eyebrow {
  color: var(--atoms-accent);
  font-weight: 600;
  margin: 0;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  font-size: 0.8rem;
}

.lead {
  color: var(--atoms-muted);
  margin: 0;
}

.card {
  border: 1px solid var(--atoms-border);
  background: var(--atoms-surface);
  border-radius: 16px;
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.card h2 {
  margin: 0;
  font-size: 1rem;
}

label {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  font-size: 0.9rem;
  color: var(--atoms-muted);
}

input,
textarea {
  border-radius: 10px;
  border: 1px solid var(--atoms-border);
  background: var(--atoms-bg);
  color: inherit;
  padding: 0.6rem 0.75rem;
  font: inherit;
}

button.primary {
  align-self: flex-start;
  background: var(--atoms-accent);
  color: white;
  border: none;
  border-radius: 10px;
  padding: 0.55rem 1rem;
  font: inherit;
  cursor: pointer;
}

button.primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.error {
  color: #ff9b9b;
  margin: 0;
}

ul {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

li {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  align-items: baseline;
}

button.link {
  background: none;
  border: none;
  color: var(--atoms-accent);
  padding: 0;
  font: inherit;
  cursor: pointer;
  text-align: left;
}

.muted {
  color: var(--atoms-muted);
  font-size: 0.8rem;
  white-space: nowrap;
}
</style>