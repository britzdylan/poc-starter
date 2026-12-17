<template>
    <div class="flex w-full grow flex-col">
        <AccountNavigation :page-title="t('securityPage.title')">
            <div class="flex w-full flex-col gap-8">
                <div class="flex items-start gap-3.5">
                    <div class="grid size-10 shrink-0 place-items-center rounded-md bg-muted text-foreground">
                        <ShieldCheck class="size-5" />
                    </div>
                    <div class="min-w-0 flex-1">
                        <h2 class="text-base font-semibold text-foreground">{{ t('securityPage.heading') }}</h2>
                        <p class="mt-0.5 max-w-prose text-sm text-muted-foreground">
                            {{ t('securityPage.description') }}
                        </p>
                    </div>
                </div>

                <ChangePasswordForm />

                <DeleteAccountForm />
            </div>
        </AccountNavigation>
    </div>
</template>

<script setup lang="ts">
import { ShieldCheck } from '@lucide/vue'
import AccountNavigation from '~/components/composed/AccountNavigation.vue';
import ChangePasswordForm from '~/components/composed/ChangePasswordForm.vue';
import DeleteAccountForm from '~/components/composed/DeleteAccountForm.vue';

definePageMeta({
    i18n: {
        paths: {
            en: '/account/security',
        }
    }
})

const { t } = useI18n();
</script>
