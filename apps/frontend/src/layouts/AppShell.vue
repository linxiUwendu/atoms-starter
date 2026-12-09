<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink, RouterView, useRoute } from 'vue-router'
import { createFolder, listFolders } from '@/api/folders'
import { listProjects } from '@/api/projects'
import AtomsLogo from '@/components/brand/AtomsLogo.vue'
import NavIcon from '@/components/icons/NavIcon.vue'
import type { Folder, ProjectSummary } from '@atoms-demo/shared'

const route = useRoute()
const recentProjects = ref<ProjectSummary[]>([])
const folders = ref<Folder[]>([])
const creatingFolder = ref(false)

const immersive = computed(
  () => route.name === 'project-build' && route.query.immersive === '1',
)

const navItems = [
  { path: '/', label: '首页', icon: 'home' as const },
  { path: '/resources', label: '资源', icon: 'resources' as const },
  { path: '/projects', label: '项目', icon: 'projects' as const },
  { path: '/scheduled-tasks', label: '定时任务', icon: 'tasks' as const },
]

function isActive(path: string) {
  if (path === '/') return route.path === '/'
  if (path === '/projects') {
    return route.path === '/projects' || route.name === 'project-build'
  }
  return route.path === path || route.path.startsWith(`${path}/`)
}

async function refreshSidebar() {
  try {
    const [projects, folderRows] = await Promise.all([listProjects(), listFolders()])
    recentProjects.value = projects.slice(0, 6)
    folders.value = folderRows
  } catch {
    recentProjects.value = []
    folders.value = []
  }
}

async function onCreateFolder() {
  const name = window.prompt('文件夹名称')
  if (!name?.trim() || creatingFolder.value) return
  creatingFolder.value = true
  try {
    await createFolder({ name: name.trim() })
    await refreshSidebar()
  } finally {
    creatingFolder.value = false
  }
}

onMounted(refreshSidebar)
</script>

<template>
  <div v-if="immersive" class="immersive-root">
    <RouterView />
  </div>

  <div v-else class="shell">
    <aside class="sidebar">
      <div class="brand-row">
        <AtomsLogo />
        <span class="brand-name">Atoms</span>
      </div>

      <button type="button" class="workspace-chip" disabled>
        Atoms Demo 工作区
      </button>

      <nav class="nav">
        <RouterLink
          v-for="item in navItems"
          :key="item.path"
          :to="item.path"
          class="nav-item"
          :class="{ active: isActive(item.path) }"
        >
          <NavIcon :name="item.icon" />
          <span>{{ item.label }}</span>
        </RouterLink>
      </nav>

      <div class="sidebar-section">
        <div class="section-head">
          <span>文件夹</span>
          <button type="button" class="text-btn" @click="onCreateFolder">+ 创建文件夹</button>
        </div>
        <RouterLink
          v-for="folder in folders"
          :key="folder.id"
          :to="{ path: '/projects', query: { folderId: folder.id } }"
          class="folder-item"
          :class="{ active: route.path === '/projects' && route.query.folderId === folder.id }"
        >
          <NavIcon name="folder" />
          <span>{{ folder.name }}</span>
        </RouterLink>
      </div>

      <div v-if="recentProjects.length > 0" class="sidebar-section recent">
        <p class="section-label">最近</p>
        <RouterLink
          v-for="project in recentProjects"
          :key="project.id"
          :to="`/projects/${project.id}`"
          class="recent-item"
        >
          <span class="emoji">{{ project.coverThumbnail }}</span>
          <span class="truncate">{{ project.title }}</span>
        </RouterLink>
      </div>

      <footer class="sidebar-footer">
        <button type="button" class="icon-btn" aria-label="设置">
          <NavIcon name="settings" />
        </button>
        <button type="button" class="icon-btn" aria-label="通知">
          <NavIcon name="bell" />
        </button>
      </footer>
    </aside>

    <main class="main">
      <RouterView />
    </main>
  </div>
</template>

<style scoped>
.immersive-root {
  min-height: 100vh;
  background: var(--atoms-bg);
}

.shell {
  min-height: 100vh;
  display: grid;
  grid-template-columns: 248px 1fr;
  background: var(--atoms-main-bg);
}

.sidebar {
  background: var(--atoms-sidebar);
  border-right: 1px solid var(--atoms-border-soft);
  display: flex;
  flex-direction: column;
  padding: 14px 12px 12px;
  gap: 10px;
}

.brand-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 8px;
}

.brand-name {
  font-size: 1.05rem;
  font-weight: 650;
  letter-spacing: -0.02em;
}

.workspace-chip {
  margin: 0 6px;
  border: 1px solid var(--atoms-border);
  background: #101014;
  color: var(--atoms-muted);
  border-radius: 10px;
  padding: 7px 10px;
  font-size: 0.82rem;
  text-align: left;
}

.nav {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding-top: 4px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 10px;
  color: var(--atoms-muted);
  text-decoration: none;
  font-size: 0.92rem;
}

.nav-item.active {
  background: var(--atoms-nav-active);
  color: var(--atoms-text);
}

.sidebar-section {
  padding: 4px 4px 0;
}

.section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: var(--atoms-muted);
  font-size: 0.8rem;
  padding: 4px 6px;
}

.text-btn {
  border: none;
  background: transparent;
  color: var(--atoms-muted);
  font-size: 0.75rem;
  cursor: pointer;
}

.folder-item,
.recent-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 8px;
  border-radius: 8px;
  color: var(--atoms-muted);
  text-decoration: none;
  font-size: 0.85rem;
}

.folder-item:hover,
.folder-item.active,
.recent-item:hover {
  background: #131316;
  color: var(--atoms-text);
}

.folder-item.active {
  background: var(--atoms-nav-active);
}

.section-label {
  margin: 0;
  padding: 2px 6px 6px;
  font-size: 0.8rem;
  color: var(--atoms-muted);
}

.recent {
  flex: 1;
  min-height: 0;
  overflow: auto;
}

.emoji {
  width: 1.1rem;
  text-align: center;
}

.truncate {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sidebar-footer {
  margin-top: auto;
  display: flex;
  gap: 4px;
  padding: 8px 6px 2px;
  border-top: 1px solid var(--atoms-border-soft);
}

.icon-btn {
  width: 34px;
  height: 34px;
  border: none;
  border-radius: 10px;
  background: transparent;
  color: var(--atoms-muted);
  display: grid;
  place-items: center;
  cursor: pointer;
}

.icon-btn:hover {
  background: #151519;
  color: var(--atoms-text);
}

.main {
  min-width: 0;
  min-height: 100vh;
  background:
    radial-gradient(1200px 420px at 20% -10%, rgba(99, 102, 241, 0.08), transparent),
    var(--atoms-main-bg);
}

@media (max-width: 980px) {
  .shell {
    grid-template-columns: 1fr;
  }

  .sidebar {
    border-right: none;
    border-bottom: 1px solid var(--atoms-border-soft);
  }

  .nav {
    flex-direction: row;
    flex-wrap: wrap;
  }
}
</style>