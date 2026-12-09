<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { listProjects, setProjectFavorite } from '@/api/projects'
import type { ProjectSummary } from '@atoms-demo/shared'

const router = useRouter()
const route = useRoute()

const projects = ref<ProjectSummary[]>([])
const loading = ref(true)
const error = ref('')
const tab = ref<'all' | 'favorite'>('all')

const folderId = computed(() => route.query.folderId as string | undefined)

async function load() {
  loading.value = true
  error.value = ''
  try {
    projects.value = await listProjects({
      favorite: tab.value === 'favorite' ? true : undefined,
      folderId: folderId.value,
    })
  } catch (e) {
    error.value = e instanceof Error ? e.message : '加载失败'
  } finally {
    loading.value = false
  }
}

async function toggleFavorite(event: Event, project: ProjectSummary) {
  event.stopPropagation()
  await setProjectFavorite(project.id, !project.favorite)
  await load()
}

function openProject(id: string) {
  void router.push({ name: 'project-build', params: { id } })
}

watch([tab, folderId], () => {
  void load()
})

onMounted(load)
</script>

<template>
  <div class="page">
    <header class="page-header">
      <div>
        <h1>项目</h1>
        <p v-if="folderId">文件夹筛选中</p>
        <p v-else>你的全部构建项目</p>
      </div>
    </header>

    <div class="tabs">
      <button type="button" class="tab" :class="{ active: tab === 'all' }" @click="tab = 'all'">
        全部
      </button>
      <button
        type="button"
        class="tab"
        :class="{ active: tab === 'favorite' }"
        @click="tab = 'favorite'"
      >
        已收藏
      </button>
    </div>

    <p v-if="error" class="error">{{ error }}</p>
    <p v-else-if="loading" class="muted">加载中…</p>
    <p v-else-if="projects.length === 0" class="muted">还没有项目，从首页或资源开始创建吧。</p>

    <section v-else class="grid">
      <article
        v-for="project in projects"
        :key="project.id"
        class="card"
        @click="openProject(project.id)"
      >
        <div class="cover">
          <span class="thumb">{{ project.coverThumbnail }}</span>
        </div>
        <div class="meta">
          <div class="row">
            <h2>{{ project.title }}</h2>
            <button
              type="button"
              class="star"
              :data-active="project.favorite"
              @click="toggleFavorite($event, project)"
            >
              {{ project.favorite ? '★' : '☆' }}
            </button>
          </div>
          <p>{{ new Date(project.updatedAt).toLocaleDateString() }}</p>
        </div>
      </article>
    </section>
  </div>
</template>

<style scoped>
.page {
  padding: 1.75rem 2rem 2rem;
}

.page-header h1 {
  margin: 0;
  font-size: 1.75rem;
  font-weight: 650;
}

.page-header p {
  margin: 0.35rem 0 0;
  color: var(--atoms-muted);
}

.tabs {
  display: flex;
  gap: 0.5rem;
  margin: 1.2rem 0 0.2rem;
}

.tab {
  border: 1px solid var(--atoms-border);
  background: transparent;
  color: var(--atoms-muted);
  border-radius: 999px;
  padding: 0.35rem 0.85rem;
  cursor: pointer;
}

.tab.active {
  background: var(--atoms-nav-active);
  color: var(--atoms-text);
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 1rem;
  margin-top: 1rem;
}

.card {
  border: 1px solid var(--atoms-border);
  border-radius: 16px;
  overflow: hidden;
  background: #151519;
  cursor: pointer;
  transition: border-color 0.15s ease;
}

.card:hover {
  border-color: #3f3f46;
}

.cover {
  height: 148px;
  background: linear-gradient(180deg, #1d1d22 0%, #141418 100%);
  display: grid;
  place-items: center;
}

.thumb {
  font-size: 2.4rem;
}

.meta {
  padding: 0.75rem 0.85rem 0.9rem;
}

.row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.meta h2 {
  margin: 0;
  font-size: 0.95rem;
  font-weight: 600;
}

.meta p {
  margin: 0.35rem 0 0;
  color: var(--atoms-muted);
  font-size: 0.82rem;
}

.star {
  border: none;
  background: transparent;
  color: #71717a;
  font-size: 1rem;
  cursor: pointer;
}

.star[data-active='true'] {
  color: #fbbf24;
}

.error {
  color: #ff9b9b;
}
.muted {
  color: var(--atoms-muted);
}
</style>