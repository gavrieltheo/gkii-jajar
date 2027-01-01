<script setup lang="ts">
const props = defineProps<{ name: string }>()
const paths: Record<string, string> = {
 dashboard: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 people: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M17 4a4 4 0 0 1 0 8 M22 21v-2a4 4 0 0 0-3-4',
 calendar: 'M4 5h16v16H4z M8 2v6 M16 2v6 M4 11h16 M8 15h3',
 wallet: 'M3 5h16v4H3z M3 9v12h18V9z M16 14h5v3h-5z',
 document: 'M5 3h10l4 4v14H5z M14 3v5h5 M8 12h8 M8 16h6',
 history: 'M3 11a9 9 0 1 1 2 7 M3 4v7h7 M12 7v6l3 2',
 letter: 'M3 5h18v14H3z M3 5l9 8 9-8',
 public: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20 M2 12h20 M12 2c-5 6-5 14 0 20 M12 2c5 6 5 14 0 20',
 logout: 'M9 3H3v18h6 M9 12h12 M16 7l5 5-5 5'
}
const aliases: Record<string,string> = {family:'people',member:'people',account:'people',schedule:'calendar',category:'wallet',offering:'wallet',finance:'wallet',report:'document',info:'document'}
const path = computed(() => paths[aliases[props.name] ?? props.name] ?? paths.document)
</script>
<template><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path :d="path" /></svg></template>
