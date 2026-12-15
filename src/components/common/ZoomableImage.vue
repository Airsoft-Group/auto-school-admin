<template>
    <img v-bind="$attrs" :src="src" :alt="alt" :title="t('test.zoom_image')" class="cursor-zoom-in" @click="open" />
    <Teleport to="body">
        <transition name="zoom-fade">
            <div
                v-if="isOpen"
                class="fixed inset-0 z-[3000] flex items-center justify-center bg-black/90 p-3 sm:p-6 cursor-zoom-out"
                role="dialog"
                aria-modal="true"
                @click="close"
            >
                <img :src="src" :alt="alt" class="w-full h-full object-contain select-none" />
                <button
                    type="button"
                    class="absolute top-3 right-3 w-11 h-11 rounded-full bg-white/15 hover:bg-white/30 text-white text-2xl leading-none flex items-center justify-center transition"
                    :aria-label="t('test.close')"
                    :title="t('test.close')"
                    @click.stop="close"
                >
                    ✕
                </button>
            </div>
        </transition>
    </Teleport>
</template>

<script setup lang="ts">
import { isImageZoomOpen } from '@/composables/useTestScreen'
import { onBeforeUnmount, ref } from 'vue'
import { useI18n } from 'vue-i18n'

// Bosilganda rasm butun ekranga kattalashadi; yopish: rasmni yoki ✕ ni bosish, Esc
defineOptions({ inheritAttrs: false })
defineProps<{ src: string; alt?: string }>()

const { t } = useI18n()
const isOpen = ref(false)

const onKeydown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') close()
}

function open() {
    isOpen.value = true
    isImageZoomOpen.value = true
    window.addEventListener('keydown', onKeydown)
}

function close() {
    if (!isOpen.value) return
    isOpen.value = false
    isImageZoomOpen.value = false
    window.removeEventListener('keydown', onKeydown)
}

onBeforeUnmount(close)
</script>

<style scoped>
.zoom-fade-enter-active,
.zoom-fade-leave-active {
    transition: opacity 0.15s ease;
}
.zoom-fade-enter-from,
.zoom-fade-leave-to {
    opacity: 0;
}
</style>
