<template>
    <div class="min-h-screen flex flex-col">
        <!-- Header -->
        <header class="flex flex-wrap justify-between items-center gap-y-2 px-3 sm:px-6 py-4 border-b border-gray-200 bg-white sticky top-0 z-20">
            <h1 class="flex items-center gap-2.5 text-2xl font-extrabold text-gray-800 leading-tight cursor-pointer" @click="router.push('/')">
                <img src="/favicon.svg" alt="AvtoSchool" class="w-9 h-9 shrink-0" />
                <span class="hidden sm:inline">Avto<span class="text-blue-600">School</span></span>
            </h1>
            <div class="flex items-center gap-2 sm:gap-4">
                <!-- Til tugmalari: uz — kirill, oz — lotin -->
                <div class="flex items-center rounded-lg border border-gray-200 bg-gray-50 p-0.5" role="group">
                    <button
                        v-for="item in languages"
                        :key="item.code"
                        type="button"
                        class="px-2 sm:px-3 py-1.5 rounded-md text-xs sm:text-sm font-semibold whitespace-nowrap transition"
                        :class="locale === item.code ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-600 hover:bg-white hover:text-blue-600'"
                        :aria-pressed="locale === item.code"
                        @click="changeLanguage(item.code)"
                    >
                        {{ item.label }}
                    </button>
                </div>

                <!-- If user is logged in -->
                <div v-if="user" class="relative" @mouseenter="menuOpen = true" @mouseleave="menuOpen = false">
                    <div class="flex items-center gap-3 cursor-pointer">
                        <div class="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-semibold">
                            {{ user.fullName?.charAt(0).toUpperCase() || 'U' }}
                        </div>
                        <div class="md:flex flex-col text-left leading-tight hidden">
                            <span class="text-sm font-medium text-gray-800">
                                {{ user.fullName }}
                            </span>
                            <span class="text-xs text-gray-500">
                                {{ user.phoneNumber }}
                            </span>
                        </div>
                        <svg class="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
                        </svg>
                    </div>
                    <transition name="fade">
                        <div v-if="menuOpen" class="absolute right-0 mt-2 w-40 bg-white border rounded-lg shadow-lg z-10 flex flex-col">
                            <!-- <button class="w-full text-left px-4 py-2 text-sm hover:bg-gray-100" @click="router.push('/profile')">
                                {{ t('app.profile') }}
                            </button> -->
                            <button class="w-full text-left px-4 py-2 text-sm text-red-600 font-semibold hover:bg-gray-100" @click="logout">
                                {{ t('app.logout') }}
                            </button>
                        </div>
                    </transition>
                </div>
                <button
                    v-else
                    class="bg-[#2563EB] hover:bg-[#1E50C4] text-white px-4 py-2 rounded-md text-sm font-bold transition"
                    @click="router.push('/login')"
                >
                    {{ t('app.login') }}
                </button>
            </div>
        </header>

        <main class="flex-1 overflow-y-auto">
            <router-view v-slot="{ Component }">
                <transition name="fade" mode="out-in">
                    <component :is="Component" />
                </transition>
            </router-view>
        </main>
    </div>
</template>

<script setup lang="ts">
import { useExamStore, useUserStore } from '@/stores'
import { setLocale } from '@/utils/i18n'
import { ElMessageBox } from 'element-plus'
import { computed, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
const userStore = useUserStore()
const examStore = useExamStore()
const user = computed(() => userStore.user)
const router = useRouter()
const menuOpen = ref(false)
const { t, locale } = useI18n()
// Tartib: Русский, Ўзбекча (kirill), O‘zbekcha (lotin)
const languages = [
    { code: 'ru', label: 'Русский' },
    { code: 'uz', label: 'Ўзбекча' },
    { code: 'oz', label: 'O‘zbekcha' },
]
const changeLanguage = (code: string) => {
    if (code !== locale.value) setLocale(code)
}

onMounted(() => {
    if (userStore.token) {
        userStore.fetchUserInfo()
        examStore.fetchResult()
    }
})
const logout = async () => {
    ElMessageBox.confirm('Tizimdan chiqishni xohlaysizmi?', 'Ogohlantirish', {
        confirmButtonText: 'Ha',
        cancelButtonText: "Yo'q",
        type: 'warning',
        draggable: true,
    })
        .then(async () => {
            await userStore.logout()
            router.push('/login')
        })
        .catch(() => {})
}
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.3s ease;
}
.fade-enter-from,
.fade-leave-to {
    opacity: 0;
}
</style>
