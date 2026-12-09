<script setup lang="ts">
import type { Artifact } from '@atoms-demo/shared'
import { Sandpack } from '@codesandbox/sandpack-react'
import { computed } from 'vue'

const props = defineProps<{
  artifact: Artifact | null | undefined
}>()

const files = computed(() => props.artifact?.files ?? {})
const customSetup = computed(() => ({
  dependencies: props.artifact?.dependencies ?? {
    react: '^18.2.0',
    'react-dom': '^18.2.0',
  },
}))
</script>

<template>
  <div class="preview-root">
    <Sandpack
      v-if="artifact"
      template="react"
      :files="files"
      :custom-setup="customSetup"
      :options="{
        showNavigator: false,
        showTabs: true,
        editorHeight: 280,
      }"
    />
    <div v-else class="placeholder">
      <p>暂无预览</p>
      <p class="hint">点击「生成预览」将根据对话生成可交互应用。</p>
    </div>
  </div>
</template>

<style scoped>
.preview-root {
  height: 100%;
  min-height: 420px;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid var(--atoms-border);
}

.preview-root :deep(.sp-wrapper) {
  height: 100% !important;
}

.placeholder {
  height: 100%;
  min-height: 420px;
  display: grid;
  place-content: center;
  text-align: center;
  color: var(--atoms-muted);
  gap: 0.35rem;
}

.hint {
  font-size: 0.85rem;
}
</style>