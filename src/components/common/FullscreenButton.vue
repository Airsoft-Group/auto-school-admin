<template>
    <button
        v-if="isSupported"
        type="button"
        class="text-white hover:text-yellow-300 transition-colors"
        :title="isFullscreen ? t('test.exit_fullscreen') : t('test.fullscreen')"
        :aria-label="isFullscreen ? t('test.exit_fullscreen') : t('test.fullscreen')"
        @click="toggleFullscreen"
    >
        <svg
            class="w-7 h-7"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
        >
            <path v-if="isFullscreen" d="M8 3v3a2 2 0 0 1-2 2H3M21 8h-3a2 2 0 0 1-2-2V3M3 16h3a2 2 0 0 1 2 2v3M16 21v-3a2 2 0 0 1 2-2h3" />
            <path v-else d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3" />
        </svg>
    </button>
</template>

<script setup lang="ts">
import { useTestFullscreen } from '@/composables/useTestScreen'
import { useI18n } from 'vue-i18n'

// Test sahifasidagi to'liq ekran tugmasi; tugma yo'qolganda (test tugadi yoki sahifadan chiqildi) to'liq ekran yopiladi
const { t } = useI18n()
const { isSupported, isFullscreen, toggleFullscreen } = useTestFullscreen()
</script>
