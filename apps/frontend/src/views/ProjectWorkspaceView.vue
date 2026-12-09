<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { streamProjectGenerate } from '@/api/generate'
import { listFolders } from '@/api/folders'
import {
  addProjectMessage,
  getProject,
  setProjectFavorite,
  setProjectFolder,
  updateProjectTitle,
} from '@/api/projects'
import AppPreview from '@/components/AppPreview.vue'
import { rememberProjectId } from '@/composables/useRecentProjects'
import type { Artifact, Folder, GeneratePhase, Project } from '@atoms-demo/shared'

const route = useRoute()
const router = useRouter()

const project = ref<Project | null>(null)
const loading = ref(true)
const error = ref('')
const draft = ref('')
const savingTitle = ref(false)
const sending = ref(false)
const generating = ref(false)
const agentPhase = ref<GeneratePhase | null>(null)
const agentStatus = ref('')
const previewArtifact = ref<Artifact | null>(null)
const folders = ref<Folder[]>([])

const projectId = computed(() => route.params.id as string)
const immersive = computed(() => route.query.immersive === '1')

async function loadProject() {
  loading.value = true
  error.value = ''
  try {
    const data = await getProject(projectId.value)
    project.value = data
    previewArtifact.value = data.latestArtifact ?? null
    rememberProjectId(data.id)
  } catch (e) {
    error.value = e instanceof Error ? e.message : '加载失败'
    project.value = null
  } finally {
    loading.value = false
  }
}

async function saveTitle() {
  if (!project.value) return
  const title = project.value.title.trim()
  if (!title) return
  savingTitle.value = true
  try {
    project.value = await updateProjectTitle(project.value.id, title)
  } catch (e) {
    error.value = e instanceof Error ? e.message : '保存标题失败'
  } finally {
    savingTitle.value = false
  }
}

async function sendMessage() {
  if (!project.value) return
  const content = draft.value.trim()
  if (!content || sending.value) return

  sending.value = true
  error.value = ''
  try {
    const message = await addProjectMessage(project.value.id, 'user', content)
    project.value.messages.push(message)
    draft.value = ''
  } catch (e) {
    error.value = e instanceof Error ? e.message : '发送失败'
  } finally {
    sending.value = false
  }
}

async function generatePreview() {
  if (!project.value || generating.value) return
  generating.value = true
  agentPhase.value = null
  agentStatus.value = '准备生成…'
  error.value = ''
  try {
    await streamProjectGenerate(project.value.id, (event) => {
      if (event.type === 'phase') {
        agentPhase.value = event.phase ?? null
      }
      if (event.type === 'assistant_delta' && event.text) {
        agentStatus.value = event.text
      }
      if (event.type === 'error') {
        error.value = event.message ?? '生成失败'
      }
      if (event.type === 'artifact' && event.artifact && project.value) {
        previewArtifact.value = {
          id: 'stream-preview',
          projectId: project.value.id,
          version: (previewArtifact.value?.version ?? 0) + 1,
          files: event.artifact.files,
          dependencies: event.artifact.dependencies ?? {
            react: '^18.2.0',
            'react-dom': '^18.2.0',
          },
          template: event.artifact.template ?? 'react',
          createdAt: new Date().toISOString(),
        }
      }
      if (event.type === 'done') {
        agentStatus.value = '生成完成'
      }
    })
    project.value = await getProject(project.value.id)
    previewArtifact.value = project.value.latestArtifact ?? previewArtifact.value
  } catch (e) {
    error.value = e instanceof Error ? e.message : '生成失败'
  } finally {
    generating.value = false
  }
}

function goHome() {
  void router.push({ name: 'projects' })
}

function toggleImmersive() {
  const next = immersive.value ? undefined : '1'
  void router.replace({
    name: 'project-build',
    params: { id: projectId.value },
    query: next ? { immersive: next } : {},
  })
}

async function toggleFavorite() {
  if (!project.value) return
  project.value = await setProjectFavorite(project.value.id, !project.value.favorite)
}

async function onFolderChange(event: Event) {
  if (!project.value) return
  const value = (event.target as HTMLSelectElement).value
  const folderId = value || null
  project.value = await setProjectFolder(project.value.id, folderId)
}

watch(projectId, () => {
  void loadProject()
})

onMounted(() => {
  void loadProject()
  void listFolders().then((rows) => {
    folders.value = rows
  })
})
</script>

<template>
  <div class="workspace">
    <header class="topbar">
      <button type="button" class="ghost" @click="goHome">← 返回</button>
      <div class="title-block">
        <input
          v-if="project"
          v-model="project.title"
          class="title-input"
          type="text"
          :disabled="savingTitle"
          @change="saveTitle"
        />
        <span v-else class="title-placeholder">Atoms Demo</span>
        <span v-if="project" class="meta">ID: {{ project.id.slice(0, 8) }}…</span>
      </div>
      <div class="actions">
        <button
          v-if="project"
          type="button"
          class="ghost"
          :data-active="project.favorite"
          @click="toggleFavorite"
        >
          {{ project.favorite ? '★ 已收藏' : '☆ 收藏' }}
        </button>
        <select
          v-if="project"
          class="folder-select"
          :value="project.folderId ?? ''"
          @change="onFolderChange"
        >
          <option value="">未分组</option>
          <option v-for="folder in folders" :key="folder.id" :value="folder.id">
            {{ folder.name }}
          </option>
        </select>
        <button type="button" class="ghost" @click="toggleImmersive">
          {{ immersive ? '退出全屏' : '全屏工作台' }}
        </button>
        <button type="button" class="primary" :disabled="generating" @click="generatePreview">
          {{ generating ? '生成中…' : '生成预览' }}
        </button>
      </div>
    </header>

    <p v-if="error" class="banner error">{{ error }}</p>
    <p v-else-if="loading" class="banner">加载项目中…</p>

    <main v-if="project && !loading" class="panes">
      <section class="chat-pane">
        <h2>构建对话</h2>
        <div v-if="agentPhase || generating" class="agent-steps">
          <span :data-active="agentPhase === 'understand' || generating">理解</span>
          <span :data-active="agentPhase === 'build'">构建</span>
          <span :data-active="agentPhase === 'ready'">就绪</span>
          <p v-if="agentStatus" class="agent-status">{{ agentStatus }}</p>
        </div>
        <div class="messages">
          <p v-if="project.messages.length === 0" class="empty">
            描述你想构建的应用，消息会持久保存到 SQLite。
          </p>
          <article
            v-for="message in project.messages"
            :key="message.id"
            class="message"
            :data-role="message.role"
          >
            <header>{{ message.role }}</header>
            <p>{{ message.content }}</p>
          </article>
        </div>
        <form class="composer" @submit.prevent="sendMessage">
          <textarea
            v-model="draft"
            rows="4"
            placeholder="例如：做一个待办清单，支持添加、完成、筛选…"
            :disabled="sending"
          />
          <button type="submit" class="primary" :disabled="sending || !draft.trim()">
            {{ sending ? '发送中…' : '发送' }}
          </button>
        </form>
      </section>

      <section class="preview-pane">
        <h2>应用预览</h2>
        <AppPreview :artifact="previewArtifact" />
      </section>
    </main>
  </div>
</template>

<style scoped>
.workspace {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--atoms-main-bg);
  color: var(--atoms-text);
}

.topbar {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.75rem 1.25rem;
  border-bottom: 1px solid var(--atoms-border);
  background: rgba(9, 9, 11, 0.9);
  backdrop-filter: blur(8px);
}

.actions {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  flex-wrap: wrap;
}

.folder-select {
  border: 1px solid var(--atoms-border);
  background: #101014;
  color: var(--atoms-muted);
  border-radius: 10px;
  padding: 0.35rem 0.55rem;
  font-size: 0.82rem;
}

button.ghost[data-active='true'] {
  color: #fbbf24;
}

.title-block {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
}

.title-input {
  font-size: 1rem;
  font-weight: 600;
  border: 1px solid transparent;
  background: transparent;
  color: inherit;
  padding: 0.25rem 0.5rem;
  border-radius: 8px;
}

.title-input:hover,
.title-input:focus {
  border-color: var(--atoms-border);
  background: var(--atoms-bg);
}

.title-placeholder {
  font-weight: 600;
}

.meta {
  font-size: 0.75rem;
  color: var(--atoms-muted);
}

.panes {
  flex: 1;
  display: grid;
  grid-template-columns: minmax(320px, 42%) 1fr;
  min-height: 0;
}

.chat-pane,
.preview-pane {
  display: flex;
  flex-direction: column;
  min-height: 0;
  padding: 1rem 1.25rem;
}

.chat-pane {
  border-right: 1px solid var(--atoms-border);
}

h2 {
  margin: 0 0 0.75rem;
  font-size: 0.9rem;
  color: var(--atoms-muted);
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.messages {
  flex: 1;
  overflow: auto;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding-bottom: 0.75rem;
}

.message {
  border: 1px solid var(--atoms-border);
  border-radius: 12px;
  padding: 0.75rem;
  background: var(--atoms-surface);
}

.message header {
  font-size: 0.75rem;
  color: var(--atoms-muted);
  text-transform: capitalize;
  margin-bottom: 0.35rem;
}

.message[data-role='user'] {
  border-color: color-mix(in srgb, var(--atoms-accent) 35%, var(--atoms-border));
}

.empty {
  color: var(--atoms-muted);
  font-size: 0.95rem;
}

.composer {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.composer textarea {
  resize: vertical;
  min-height: 96px;
  border-radius: 12px;
  border: 1px solid var(--atoms-border);
  background: var(--atoms-surface);
  color: inherit;
  padding: 0.75rem;
  font: inherit;
}

.agent-steps {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  align-items: center;
  margin-bottom: 0.75rem;
}

.agent-steps span {
  font-size: 0.75rem;
  padding: 0.2rem 0.5rem;
  border-radius: 999px;
  border: 1px solid var(--atoms-border);
  color: var(--atoms-muted);
}

.agent-steps span[data-active='true'] {
  color: white;
  background: var(--atoms-accent);
  border-color: transparent;
}

.agent-status {
  width: 100%;
  margin: 0.15rem 0 0;
  font-size: 0.8rem;
  color: var(--atoms-muted);
}

.banner {
  margin: 0;
  padding: 0.6rem 1.25rem;
  font-size: 0.9rem;
}

.banner.error {
  background: color-mix(in srgb, crimson 12%, transparent);
  color: #ffb4b4;
}

button {
  font: inherit;
  cursor: pointer;
  border-radius: 10px;
  border: 1px solid var(--atoms-border);
  padding: 0.45rem 0.85rem;
  background: var(--atoms-surface);
  color: inherit;
}

button.primary {
  background: var(--atoms-accent);
  border-color: transparent;
  color: white;
}

button:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

button.ghost {
  background: transparent;
}

@media (max-width: 900px) {
  .panes {
    grid-template-columns: 1fr;
  }

  .chat-pane {
    border-right: none;
    border-bottom: 1px solid var(--atoms-border);
    min-height: 50vh;
  }
}
</style>