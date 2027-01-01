<script setup lang="ts">
const paths = {
  arrow: 'M3 12h18m-8-8 8 8-8 8',
  peak: 'M1 20 11 3l10 17zm6-10 4 3 3-4M16 10l2-3 5 9',
  time: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2',
  path: 'M7 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM22 6a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM7 18h11a3 3 0 0 0 0-6H6a3 3 0 0 1 0-6h11',
  map: 'm2 5 7-3 6 3 7-3v17l-7 3-6-3-7 3zm7-3v17m6-14v17',
  download: 'M12 2v14m-6-6 6 6 6-6M3 16v5h18v-5',
  plus: 'M4 12h16M12 4v16',
  menu: 'M1 9h22M1 15h22',
  reset: 'M3 11a9 9 0 1 1 2 7M3 4v7h7',
  layers: 'm1 8 11-6 11 6-11 6zm0 5 11 6 11-6M1 17l11 6 11-6',
}
defineProps<{ name: keyof typeof paths }>()
</script>
<template>
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.6"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path :d="paths[name]" />
  </svg>
</template>
