<script setup lang="ts">
import { Toaster } from '@/components/ui/sonner'
import 'vue-sonner/style.css'
</script>

<template>
  <div class="flex flex-col min-h-screen">
    <Toaster rich-colors position="top-center" />
    <slot />
  </div>
</template>
