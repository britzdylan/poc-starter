<template>
    <div class="flex flex-col w-full">
        <h1 class="text-display">{{ pageTitle }}</h1>
        <component :is="subTitleTag" v-if="pageSubtitle" class="text-primary/80">{{ pageSubtitle }}</component>
    </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{
    pageTitle: string
    pageSubtitle?: string
    subTitleTag?: string
}>(), {
    subTitleTag: 'h2'
})
</script>

<style scoped>

</style>