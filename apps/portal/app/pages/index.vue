<script setup lang="ts">
definePageMeta({
  layout: 'default',
  i18n: {
    paths: {
      en: '/',
    },
  },
})

const { user } = useAuth()
</script>

<template>
  <section class="flex flex-col gap-6 p-6">
    <div>
      <h1 class="text-display">{{ $t('dashboardPage.title') }}</h1>
      <p class="text-muted-foreground">{{ $t('dashboardPage.welcome', { name: user?.firstName ?? user?.email ?? '' }) }}</p>
    </div>
    <Card>
      <CardHeader>
        <CardTitle>{{ $t('dashboardPage.emptyTitle') }}</CardTitle>
        <CardDescription>{{ $t('dashboardPage.emptyDescription') }}</CardDescription>
      </CardHeader>
    </Card>
  </section>
</template>
