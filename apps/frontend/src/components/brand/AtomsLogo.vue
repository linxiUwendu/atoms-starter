<template>
  <svg
    class="atoms-logo"
    width="22"
    height="22"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="atoms-logo-grad" x1="4" y1="4" x2="20" y2="20">
        <stop offset="0%" stop-color="#a5b4fc" />
        <stop offset="100%" stop-color="#6366f1" />
      </linearGradient>
    </defs>
    <path
      d="M12 2.2 20.2 7v10L12 21.8 3.8 17V7L12 2.2Z"
      stroke="url(#atoms-logo-grad)"
      stroke-width="1.6"
      fill="rgba(99,102,241,0.18)"
    />
    <circle cx="12" cy="12" r="2.2" fill="url(#atoms-logo-grad)" />
  </svg>
</template>

<style scoped>
.atoms-logo {
  color: #8b93ff;
  flex-shrink: 0;
}
</style>