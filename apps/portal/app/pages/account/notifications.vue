<template>
    <div class="flex w-full grow flex-col">
        <AccountNavigation :page-title="t('notificationsSettingsPage.title')">
            <div class="flex w-full flex-col gap-8">
                <div class="flex items-start gap-3.5">
                    <div class="grid size-10 shrink-0 place-items-center rounded-md bg-muted text-foreground">
                        <Bell class="size-5" />
                    </div>
                    <div class="min-w-0 flex-1">
                        <h2 class="text-base font-semibold text-foreground">{{ t('notificationsSettingsPage.heading') }}</h2>
                        <p class="mt-0.5 max-w-prose text-sm text-muted-foreground">
                            {{ t('notificationsSettingsPage.description') }}
                        </p>
                    </div>
                </div>

                <form class="rounded-lg border border-border bg-card p-5" @submit.prevent="submit">
                    <div class="flex flex-col gap-2">
                        <div
v-for="(item, key) in notificationSettings" :key="key"
                            class="flex items-center justify-between gap-4 rounded-md border border-border bg-background px-4 py-3">
                            <div class="min-w-0 flex-1">
                                <p class="text-sm font-medium text-foreground">
                                    {{ t(`notificationsSettingsPage.${key}.title`) }}
                                </p>
                                <p class="mt-0.5 text-sm text-muted-foreground">
                                    {{ t(`notificationsSettingsPage.${key}.description`) }}
                                </p>
                            </div>
                            <Switch
:id="key"
                                v-model="notificationSettings[key]" :disabled="submissionLoad || key === 'emailSecurityAlerts'" />
                        </div>
                    </div>
                    <Button class="mt-4 w-max" type="submit" :disabled="submissionLoad || !isDirty">
                        {{ submissionLoad ? t('notificationsSettingsPage.form.submit.loading') :
                            t('notificationsSettingsPage.form.submit.label') }}
                    </Button>
                </form>
            </div>
        </AccountNavigation>
    </div>
</template>

<script setup lang="ts">
import { Bell } from '@lucide/vue'
import type { EmailPreferences } from '@poc/types';
import { toast } from 'vue-sonner';
import AccountNavigation from '~/components/composed/AccountNavigation.vue';

definePageMeta({
    i18n: {
        paths: {
            en: '/account/notifications',
        }
    }
})

const { t } = useI18n()
const { updateEmailPreferences, getEmailPreferences, emailPreferences } = useAccount()

const pageLoad = ref<boolean>(true)
const submissionLoad = ref<boolean>(false)
const notificationSettings = ref<EmailPreferences>({
    emailMarketing: false,
    emailProductUpdates: false,
    emailSecurityAlerts: true,
    emailWeeklyDigest: false,
})

onBeforeMount(async () => {
    if (!emailPreferences.value) {
        const response = await getEmailPreferences();
        if (response.success) {
            await preparePageData(response.data)
        } else {
            toast.error(t(`ErrorCodes.${response.message}`))
        }
    } else {
        preparePageData(emailPreferences.value)
    }
    pageLoad.value = false;
})

const isDirty = computed(() => {
    return JSON.stringify(emailPreferences.value) !== JSON.stringify(notificationSettings.value)
})

const preparePageData = async (data: EmailPreferences) => {
    notificationSettings.value = { ...data, emailSecurityAlerts: true, }
}

const submit = async () => {
    submissionLoad.value = true
    const response = await updateEmailPreferences(notificationSettings.value)

    if (response.success) {
        toast.success(t(`MessageCodes.${response.message}`))
        await preparePageData(response.data)
        submissionLoad.value = false
    } else {
        toast.error(t(`ErrorCodes.${response.message}`))
        submissionLoad.value = false
    }
}
</script>