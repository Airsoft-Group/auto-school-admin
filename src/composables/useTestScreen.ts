import screenfull from 'screenfull'
import { onBeforeUnmount, ref } from 'vue'

// Test oynasi yordamchilari: to'liq ekran (F11 kabi), kattalashtirilgan rasm holati, klaviatura filtri.

// Rasm kattalashtirilgan paytda test sahifalari klaviatura tugmalarini (F1–F5, strelka) ishlatmaydi
export const isImageZoomOpen = ref(false)

// Brauzer to'liq ekranga faqat foydalanuvchi bosgan zahoti ruxsat beradi,
// shuning uchun bu funksiya click ichida, birinchi await'dan oldin chaqiriladi
export function enterFullscreen(): void {
    if (!screenfull.isEnabled || screenfull.isFullscreen) return
    screenfull.request().catch(() => {
        // Brauzer rad etsa (masalan, iPhone Safari) test oddiy oynada davom etadi
    })
}

export function exitFullscreen(): void {
    if (!screenfull.isEnabled || !screenfull.isFullscreen) return
    screenfull.exit().catch(() => {})
}

// Test sahifasi uchun: to'liq ekran holatini kuzatadi, tugma bilan almashtiradi, sahifadan chiqqanda yopadi
export function useTestFullscreen() {
    const isSupported = screenfull.isEnabled
    const isFullscreen = ref(isSupported && screenfull.isFullscreen)

    const onChange = () => {
        isFullscreen.value = screenfull.isFullscreen
    }
    const toggleFullscreen = () => {
        if (isFullscreen.value) exitFullscreen()
        else enterFullscreen()
    }

    if (isSupported) screenfull.on('change', onChange)
    onBeforeUnmount(() => {
        if (isSupported) screenfull.off('change', onChange)
        exitFullscreen()
    })

    return { isSupported, isFullscreen, toggleFullscreen }
}

// Test tugmalari e'tiborsiz qoldiriladigan holatlar: Ctrl/Cmd/Alt bilan (brauzer yorliqlari),
// matn maydonida yozilayotganda yoki rasm kattalashtirilgan paytda
export function shouldIgnoreTestKey(event: KeyboardEvent): boolean {
    if (event.ctrlKey || event.metaKey || event.altKey) return true
    if (isImageZoomOpen.value) return true
    const target = event.target as HTMLElement | null
    if (!target) return false
    return target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
}

// F1–F5 yoki 1–5 → javob tartib raqami (0–4); boshqa tugma → null
export function answerIndexFromKey(event: KeyboardEvent): number | null {
    const fMatch = /^F([1-5])$/.exec(event.key)
    if (fMatch) return Number(fMatch[1]) - 1
    if (event.key >= '1' && event.key <= '5' && event.key.length === 1) return Number(event.key) - 1
    return null
}
