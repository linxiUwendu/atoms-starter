<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { createProject } from '@/api/projects'

const router = useRouter()
const prompt = ref('')
const creating = ref(false)
const error = ref('')

const chips = ['网站', '生产力', '游戏', '数据看板']

async function submit() {
  const idea = prompt.value.trim()
  if (!idea || creating.value) return
  creating.value = true
  error.value = ''
  try {
    const project = await createProject({
      title: idea.slice(0, 40),
      initialMessage: idea,
    })
    await router.push({ name: 'project-build', params: { id: project.id } })
  } catch (e) {
    error.value = e instanceof Error ? e.message : '创建失败'
  } finally {
    creating.value = false
  }
}
</script>

<template>
  <div class="home-page">
    <h1>你今天想创造什么？</h1>
    <p class="subtitle">描述你的想法，Atoms Demo 将帮你生成可运行的网页应用。</p>

    <form class="composer" @submit.prevent="submit">
      <textarea
        v-model="prompt"
        rows="5"
        placeholder="例如：创建一个团队任务看板，支持列状态拖拽和 localStorage 保存…"
        :disabled="creating"
      />
      <div class="composer-actions">
        <div class="chips">
          <button
            v-for="chip in chips"
            :key="chip"
            type="button"
            class="chip"
            @click="prompt = `创建一个${chip}应用，界面简洁现代`"
          >
            {{ chip }}
          </button>
        </div>
        <button type="submit" class="primary" :disabled="creating || !prompt.trim()">
          {{ creating ? '创建中…' : '开始构建' }}
        </button>
      </div>
    </form>
    <p v-if="error" class="error">{{ error }}</p>
  </div>
</template>

<style scoped>
.home-page {
  max-width: 820px;
  margin: 0 auto;
  padding: 4rem 1.5rem 2rem;
  text-align: center;
}

h1 {
  margin: 0 0 0.75rem;
  font-size: clamp(1.8rem, 4vw, 2.6rem);
}

.subtitle {
  color: var(--atoms-muted);
  margin: 0 0 2rem;
}

.composer {
  text-align: left;
  background: #151519;
  border: 1px solid var(--atoms-border);
  border-radius: 20px;
  padding: 1rem;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.25);
}

.composer textarea {
  width: 100%;
  box-sizing: border-box;
  border: none;
  background: transparent;
  color: inherit;
  font: inherit;
  resize: vertical;
  min-height: 120px;
}

.composer-actions {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  align-items: center;
  margin-top: 0.75rem;
  flex-wrap: wrap;
}

.chips {
  display: flex;
  gap: 0.4rem;
  flex-wrap: wrap;
}

.chip {
  border: 1px solid var(--atoms-border);
  background: #0d1324;
  color: var(--atoms-muted);
  border-radius: 999px;
  padding: 0.25rem 0.65rem;
  font-size: 0.8rem;
  cursor: pointer;
}

.primary {
  background: var(--atoms-accent);
  color: white;
  border: none;
  border-radius: 12px;
  padding: 0.55rem 1rem;
  cursor: pointer;
}

.error {
  color: #ff9b9b;
  margin-top: 0.75rem;
}
</style>