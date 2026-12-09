<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { forkResource, listResources } from '@/api/resources'
import { RESOURCE_CATEGORIES, type Resource } from '@atoms-demo/shared'

const router = useRouter()
const category = ref<string>('all')
const resources = ref<Resource[]>([])
const loading = ref(true)
const error = ref('')
const forkingId = ref('')

const categories = RESOURCE_CATEGORIES.map((item) => ({
  id: item,
  label: item === 'all' ? '全部' : item,
}))

async function load() {
  loading.value = true
  error.value = ''
  try {
    resources.value = await listResources(category.value)
  } catch (e) {
    error.value = e instanceof Error ? e.message : '加载失败'
  } finally {
    loading.value = false
  }
}

async function useResource(resource: Resource) {
  forkingId.value = resource.id
  try {
    const project = await forkResource(resource.id)
    await router.push({ name: 'project-build', params: { id: project.id } })
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Fork 失败'
  } finally {
    forkingId.value = ''
  }
}

onMounted(load)
</script>

<template>
  <div class="page">
    <header class="page-header">
      <h1>资源</h1>
      <p>发现模板，一键 Fork 为你的项目</p>
    </header>

    <div class="filters">
      <button
        v-for="item in categories"
        :key="item.id"
        type="button"
        class="filter"
        :class="{ active: category === item.id }"
        @click="category = item.id; load()"
      >
        {{ item.label }}
      </button>
    </div>

    <p v-if="error" class="error">{{ error }}</p>
    <p v-else-if="loading" class="muted">加载中…</p>

    <section v-else class="grid">
      <article v-for="resource in resources" :key="resource.id" class="card">
        <div class="thumb">{{ resource.thumbnail }}</div>
        <h2>{{ resource.title }}</h2>
        <p>{{ resource.description }}</p>
        <button
          type="button"
          class="primary"
          :disabled="forkingId === resource.id"
          @click="useResource(resource)"
        >
          {{ forkingId === resource.id ? '创建中…' : '使用模板' }}
        </button>
      </article>
    </section>
  </div>
</template>

<style scoped>
.page {
  padding: 1.5rem 1.75rem 2rem;
}

.page-header h1 {
  margin: 0;
  font-size: 1.6rem;
}

.page-header p {
  margin: 0.35rem 0 0;
  color: var(--atoms-muted);
}

.filters {
  display: flex;
  gap: 0.5rem;
  margin: 1.25rem 0;
  flex-wrap: wrap;
}

.filter {
  border: 1px solid var(--atoms-border);
  background: transparent;
  color: var(--atoms-muted);
  border-radius: 999px;
  padding: 0.3rem 0.75rem;
  cursor: pointer;
}

.filter.active {
  background: #1a2236;
  color: var(--atoms-text);
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 1rem;
}

.card {
  border: 1px solid var(--atoms-border);
  border-radius: 16px;
  padding: 1rem;
  background: #151519;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.thumb {
  font-size: 2rem;
}

.card h2 {
  margin: 0;
  font-size: 1rem;
}

.card p {
  margin: 0;
  color: var(--atoms-muted);
  font-size: 0.9rem;
  flex: 1;
}

.primary {
  align-self: flex-start;
  background: var(--atoms-accent);
  color: white;
  border: none;
  border-radius: 10px;
  padding: 0.4rem 0.8rem;
  cursor: pointer;
}

.error {
  color: #ff9b9b;
}
.muted {
  color: var(--atoms-muted);
}
</style>