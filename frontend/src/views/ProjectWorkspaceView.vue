<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { addProjectMessage, getProject, updateProjectTitle } from '@/api/projects'
import { rememberProjectId } from '@/composables/useRecentProjects'
import type { Project } from '@/types/project'

const route = useRoute()
const router = useRouter()

const project = ref<Project | null>(null)
const loading = ref(true)
const error = ref('')
const draft = ref('')
const savingTitle = ref(false)
const sending = ref(false)

const projectId = computed(() => route.params.id as string)

async function loadProject() {
  loading.value = true
  error.value = ''
  try {
    const data = await getProject(projectId.value)
    project.value = data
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

function goHome() {
  void router.push({ name: 'home' })
}

watch(projectId, () => {
  void loadProject()
})

onMounted(() => {
  void loadProject()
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
      <button type="button" class="primary" disabled title="生成预览将在下一阶段接入">
        生成预览
      </button>
    </header>

    <p v-if="error" class="banner error">{{ error }}</p>
    <p v-else-if="loading" class="banner">加载项目中…</p>

    <main v-if="project && !loading" class="panes">
      <section class="chat-pane">
        <h2>构建对话</h2>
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
        <div class="preview-placeholder">
          <p>预览区占位</p>
          <p class="hint">下一阶段将接入 Agent 生成与 Sandpack 运行时。</p>
        </div>
      </section>
    </main>
  </div>
</template>

<style scoped>
.workspace {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--atoms-bg);
  color: var(--atoms-text);
}

.topbar {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.75rem 1.25rem;
  border-bottom: 1px solid var(--atoms-border);
  background: var(--atoms-surface);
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

.preview-placeholder {
  flex: 1;
  border: 1px dashed var(--atoms-border);
  border-radius: 16px;
  display: grid;
  place-content: center;
  text-align: center;
  gap: 0.5rem;
  color: var(--atoms-muted);
  background: color-mix(in srgb, var(--atoms-surface) 70%, transparent);
}

.hint {
  font-size: 0.85rem;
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