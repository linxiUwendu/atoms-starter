<script setup lang="ts">
defineProps<{
  name: 'home' | 'resources' | 'projects' | 'tasks' | 'folder' | 'settings' | 'bell'
}>()
</script>

<template>
  <svg class="nav-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      v-if="name === 'home'"
      d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9.5Z"
      stroke="currentColor"
      stroke-width="1.6"
      stroke-linejoin="round"
    />
    <path
      v-else-if="name === 'resources'"
      d="M12 2.5l1.1 3.4h3.6l-2.9 2.1 1.1 3.4L12 12.3l-2.9 2.1 1.1-3.4-2.9-2.1h3.6L12 2.5Z"
      stroke="currentColor"
      stroke-width="1.4"
      stroke-linejoin="round"
    />
    <path
      v-else-if="name === 'projects'"
      d="M5 7h14v12H5V7Zm2-3h10v3H7V4Z"
      stroke="currentColor"
      stroke-width="1.6"
      stroke-linejoin="round"
    />
    <path
      v-else-if="name === 'tasks'"
      d="M7 4h10v2H7V4Zm-1 4h12a1 1 0 0 1 1 1v11H5V9a1 1 0 0 1 1-1Zm3 4h6M10 15h6"
      stroke="currentColor"
      stroke-width="1.6"
      stroke-linecap="round"
    />
    <path
      v-else-if="name === 'folder'"
      d="M4 7.5A1.5 1.5 0 0 1 5.5 6H10l2 2h6.5A1.5 1.5 0 0 1 20 9.5V18a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18V7.5Z"
      stroke="currentColor"
      stroke-width="1.6"
    />
    <path
      v-else-if="name === 'settings'"
      d="M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4Zm7.5-3.2 1.6.9-1.2 2.1-1.7-.3-.9 1.4-1.9-.7-.2 1.8H12l-.2-1.8-1.9.7-.9-1.4-1.7.3-1.2-2.1 1.6-.9-.7-1.6 1.4-.9-.7-1.6h2.2l.9-1.7 1.9.7.9-1.4h2.4l.9 1.4 1.9-.7.9 1.7H19l.7 1.6-1.4.9.7 1.6Z"
      stroke="currentColor"
      stroke-width="1.2"
      stroke-linejoin="round"
    />
    <path
      v-else-if="name === 'bell'"
      d="M12 4.8a4.2 4.2 0 0 1 4.2 4.2v2.1c0 .8.3 1.6.8 2.2l.5.5H6.5l.5-.5c.5-.6.8-1.4.8-2.2V9A4.2 4.2 0 0 1 12 4.8ZM10 18.5h4"
      stroke="currentColor"
      stroke-width="1.6"
      stroke-linecap="round"
    />
  </svg>
</template>

<style scoped>
.nav-icon {
  width: 18px;
  height: 18px;
  color: currentColor;
}
</style>