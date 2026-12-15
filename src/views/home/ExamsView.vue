<template>
    <div class="p-6 w-full test h-full md:h-[calc(100vh-61px)]">
        <div v-if="loading" class="p-6">
            <el-skeleton :rows="5" animated />
        </div>

        <!-- Savollar sonini tanlash: 20 / 40 / 50 / 100 -->
        <div v-else-if="!exam" class="flex flex-col items-center justify-center min-h-[70vh] py-10">
            <h2 class="text-3xl font-bold text-white mb-2 text-center">{{ t('dashboard.cards.exam.title') }}</h2>
            <p class="text-white/80 text-lg mb-8 text-center">{{ t('test.choose_count') }}</p>
            <div class="grid grid-cols-2 md:grid-cols-4 gap-4 w-full max-w-3xl">
                <button
                    v-for="count in EXAM_QUESTION_COUNTS"
                    :key="count"
                    type="button"
                    class="group flex flex-col items-center justify-center gap-1 rounded-2xl border-2 border-white/60 bg-black/30 px-4 py-6 text-white backdrop-blur-sm transition hover:border-[#18BB49] hover:bg-[#18BB49] focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                    @click="chooseCount(count)"
                >
                    <span class="text-5xl font-extrabold leading-none">{{ count }}</span>
                    <span class="text-base font-semibold">{{ t('test.questions_label') }}</span>
                    <span class="text-sm text-white/80 group-hover:text-white">⏱ {{ count }} {{ t('test.minutes') }}</span>
                </button>
            </div>
        </div>

        <div v-else-if="finished" class="flex flex-col items-center justify-center min-h-[70vh] py-10">
            <div class="relative p-10 text-center max-w-md w-full animate-fadeIn">
                <div class="flex justify-center mb-6">
                    <div class="w-20 h-20 rounded-full bg-[#D2FFE0] flex items-center justify-center shadow-inner animate-bounceIn">
                        <svg class="w-10 h-10 text-[#18BB49]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                    </div>
                </div>

                <h2 class="text-3xl font-bold text-[#fff] mb-2">
                    {{ t('test.exam_finished') }}
                </h2>
                <p class="text-white mb-6">{{ t('test.great_job') || 'Great job, keep it up!' }}</p>

                <div class="relative flex justify-center items-center mb-8">
                    <div class="w-36 h-36 rounded-full border-[10px] border-gray-200 flex items-center justify-center relative">
                        <div
                            class="absolute w-36 h-36 rounded-full border-[10px] border-green-500"
                            :style="{ clipPath: 'inset(' + (100 - (score / totalQuestions) * 100) + '% 0 0 0)' }"
                        ></div>
                        <div class="text-center">
                            <p class="text-4xl font-extrabold text-white">{{ ((score / totalQuestions) * 100).toFixed(0) }}%</p>
                        </div>
                    </div>
                </div>

                <div class="mb-6">
                    <p class="text-xl text-white mb-1">
                        {{ t('test.correct_answers') }}: <span class="font-bold text-[#18BB49]">{{ score }}</span> /
                        <span class="text-white">{{ totalQuestions }}</span>
                    </p>
                </div>

                <div class="flex flex-col sm:flex-row justify-center gap-4 mt-6">
                    <el-button size="large" class="!px-8 !rounded-full !ml-0" @click="retake">
                        {{ t('test.retake') }}
                    </el-button>
                    <el-button size="large" class="!px-8 !rounded-full !text-white !border-none !bg-[#18BB49] !ml-0" @click="goToTopics">
                        {{ t('app.home') }}
                    </el-button>
                </div>
            </div>
        </div>
        <div v-else>
            <div class="flex flex-wrap justify-between items-center gap-3 mb-4">
                <div class="flex items-center gap-3">
                    <el-button
                        circle
                        :icon="ArrowLeftBold"
                        :disabled="currentIndex === 0"
                        :title="`${t('test.prev')} (←)`"
                        @click="goToQuestion(currentIndex - 1)"
                    />
                    <h2 class="text-lg font-semibold text-white whitespace-nowrap">
                        {{ t('test.question') }} {{ currentIndex + 1 }}/{{ totalQuestions }}
                    </h2>
                    <el-button
                        circle
                        :icon="ArrowRightBold"
                        :disabled="currentIndex >= totalQuestions - 1"
                        :title="`${t('test.next')} (→)`"
                        @click="goToQuestion(currentIndex + 1)"
                    />
                </div>
                <div class="flex items-center gap-4">
                    <el-tag :type="getTimerType()" size="large" class="!text-base !text-[#0061FF] !font-semibold">
                        ⏱ {{ formatTime(timeLeft) }}
                    </el-tag>
                    <FullscreenButton />
                    <el-button type="success" size="large" class="flex-1 w-full !ml-0 !bg-[#18BB49] !border-none" @click="finishExam">
                        {{ t('test.finish_exam') }}
                    </el-button>
                </div>
            </div>
            <div class="border-white bg-[#696969] p-5 rounded-lg shadow-sm border mb-4">
                <p class="text-white font-bold text-lg text-center">
                    {{ currentQuestion?.title?.[lang] || 'Savol yuklanmoqda...' }}
                </p>
            </div>
            <div class="grid gap-6 md:grid-cols-3 grid-cols-1">
                <div class="mb-4">
                    <div class="space-y-3">
                        <div
                            v-for="(option, i) in currentQuestion?.answers || []"
                            :key="option.id"
                            class="flex items-center gap-3 border rounded-lg px-4 py-3 transition-all cursor-pointer"
                            :class="answerClass(option.id)"
                            @click="pickAnswer(option.id)"
                        >
                            <span class="font-semibold text-white min-w-[40px] bg-[#696969] w-[40px] h-[40px] flex items-center justify-center"
                                >F{{ i + 1 }}.</span
                            >
                            <span class="text-white text-lg">{{ option.title?.[lang] }}</span>
                        </div>
                    </div>
                    <el-button
                        size="large"
                        class="flex-1 w-full mt-4"
                        :disabled="!selectedAnswer && !isCurrentQuestionAnswered"
                        @click="nextQuestion"
                    >
                        {{ t('test.next') }} <el-icon> <Right /></el-icon>
                    </el-button>
                </div>
                <div class="col-span-2">
                    <div class="p-5 mb-4 flex flex-col overflow-hidden shadow-sm border border-[#fff] rounded-xl">
                        <ZoomableImage
                            v-if="currentQuestion?.file?.path"
                            :src="getImageUrl(currentQuestion.file.path)"
                            :alt="currentQuestion.file.name || 'Question Image'"
                            class="w-full h-[400px] object-contain rounded-lg"
                        />
                        <img v-else :src="DefaultImage" alt="" class="w-full h-[400px] object-contain rounded-lg" />
                    </div>
                    <div v-if="totalQuestions > 0" class="mt-5">
                        <div class="flex flex-wrap gap-2 justify-center mb-2">
                            <button
                                v-for="(_, index) in Array(totalQuestions)"
                                :key="index"
                                class="w-10 h-10 rounded-full font-semibold transition-all border-2"
                                :class="getPaginationButtonClass(index)"
                                @click="handlePageChange(index + 1)"
                            >
                                {{ index + 1 }}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Tanlangan javob ekranda ko'rsatiladi; faqat [Tasdiqlash] dan keyin hisoblanadi -->
        <el-dialog v-model="confirmOpen" :title="t('test.confirm_answer_title')" width="min(92vw, 520px)" align-center :show-close="false">
            <div v-if="pendingAnswer" class="flex items-stretch overflow-hidden rounded-lg border-2 border-blue-500 bg-blue-50">
                <span class="flex min-w-[52px] items-center justify-center bg-blue-500 text-lg font-bold text-white"
                    >F{{ pendingAnswer.index + 1 }}</span
                >
                <span class="px-4 py-3 text-lg text-gray-900 break-words">{{ pendingAnswer.title?.[lang] }}</span>
            </div>
            <template #footer>
                <div class="flex gap-3">
                    <el-button type="success" size="large" class="flex-1 !bg-[#18BB49] !border-none" @click="confirmAnswer">
                        {{ t('test.confirm') }}
                        <span class="ml-2 hidden sm:inline text-xs opacity-80">Enter</span>
                    </el-button>
                    <el-button size="large" class="flex-1 !ml-0" @click="cancelAnswer">
                        {{ t('test.cancel') }}
                        <span class="ml-2 hidden sm:inline text-xs opacity-60">Esc</span>
                    </el-button>
                </div>
            </template>
        </el-dialog>
    </div>
</template>

<script setup lang="ts">
import { useExamStore } from '@/stores'
import { ArrowLeftBold, ArrowRightBold, Right } from '@element-plus/icons-vue'
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import DefaultImage from '@/assets/images/default-image.svg'
import { answerIndexFromKey, enterFullscreen, exitFullscreen, shouldIgnoreTestKey, useExam } from '@/composables'
import FullscreenButton from '@/components/common/FullscreenButton.vue'
import ZoomableImage from '@/components/common/ZoomableImage.vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

// Yakuniy imtihondagi savollar soni (backend ham faqat shularni qabul qiladi); vaqt — har savolga 1 daqiqa
const EXAM_QUESTION_COUNTS = [20, 40, 50, 100]

const { t, locale } = useI18n()
const lang = computed(() => locale.value as any)
const loading = ref(false)
const route = useRoute()
const router = useRouter()
const examStore = useExamStore()

const exam = ref<ReturnType<typeof useExam> | null>(null)
const totalQuestions = computed(() => exam.value?.totalQuestions ?? 0)
const currentQuestion = computed(() => exam.value?.currentQuestion || null)
const currentIndex = computed(() => exam.value?.currentIndex ?? 0)
const selectedAnswer = computed(() => exam.value?.selectedAnswer ?? null)
const timeLeft = computed(() => exam.value?.timeLeft ?? 0)
const isCurrentQuestionAnswered = computed(() => exam.value?.isCurrentQuestionAnswered ?? false)
const finished = computed(() => exam.value?.finished ?? false)
const score = computed(() => exam.value?.score ?? 0)

// Tasdiqlanishi kutilayotgan javob: bosilgan javob oynada ko'rsatiladi, [Tasdiqlash] dan keyingina hisoblanadi
const pendingAnswerId = ref<string | null>(null)
const pendingAnswer = computed(() => {
    const answers = currentQuestion.value?.answers || []
    const index = answers.findIndex((a) => a.id === pendingAnswerId.value)
    return index === -1 ? null : { ...answers[index], index }
})
const confirmOpen = computed({
    get: () => pendingAnswerId.value !== null,
    set: (open: boolean) => {
        if (!open) pendingAnswerId.value = null
    },
})

const formatTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

const pickAnswer = (answerId: string) => {
    if (isCurrentQuestionAnswered.value) return
    pendingAnswerId.value = answerId
}

const confirmAnswer = () => {
    const answerId = pendingAnswerId.value
    if (!answerId || !exam.value) return
    pendingAnswerId.value = null
    exam.value.selectAnswer(answerId)
    exam.value.nextQuestion()
}

const cancelAnswer = () => {
    pendingAnswerId.value = null
}

const nextQuestion = () => {
    if (currentIndex.value >= totalQuestions.value - 1) {
        return
    }
    exam.value?.nextQuestion()
}

// Savollar orasida o'tish (strelka tugmalari, ←/→, raqamli tugmalar)
const goToQuestion = (index: number) => {
    if (index < 0 || index >= totalQuestions.value) return
    exam.value?.jumpToQuestion(index)
}

const handlePageChange = (page: number) => {
    goToQuestion(page - 1)
}

// Boshqa savolga o'tilsa tasdiqlanmagan javob bekor bo'ladi
watch(currentIndex, () => {
    pendingAnswerId.value = null
})

const getTimerType = () => {
    if (timeLeft.value < 300) return 'danger'
    if (timeLeft.value < 600) return 'warning'
    return 'success'
}

// Yangi imtihon: oldingi imtihonlardan brauzerda qolgan holatlar o'chiriladi (to'planib qolmasin)
const clearSavedExamStates = () => {
    Object.keys(localStorage)
        .filter((key) => key.startsWith('exam_state_exam_'))
        .forEach((key) => localStorage.removeItem(key))
}

const startExam = async (count: number, forceNew: boolean) => {
    loading.value = true
    try {
        await examStore.fetchExamStart({ type: 'RANDOM', questionCount: count, forceNew })
        const data = examStore.exams?.data
        if (!data?.questions?.length) throw new Error('Imtihon savollari kelmadi')
        if (!data.isResumed) clearSavedExamStates()
        // Davom ettirilgan imtihonda vaqt serverdagi qolgan daqiqalardan (brauzerda holat saqlanmagan bo'lsa)
        const minutes = data.isResumed ? data.remainingTime : data.timeLimit
        exam.value = useExam(data.questions, 'exam', undefined, data.id || data.sessionId, minutes)
        // URL'da savollar soni turadi: sahifa yangilansa shu imtihon davom etadi
        router.replace({ query: { count: String(count) } })
    } catch (error) {
        console.error('Imtihonni boshlashda xatolik:', error)
        exitFullscreen()
        router.replace({ query: {} })
    } finally {
        loading.value = false
    }
}

const chooseCount = (count: number) => {
    enterFullscreen() // bosish paytida chaqiriladi — brauzer to'liq ekranga faqat shunda ruxsat beradi
    startExam(count, true)
}

const finishExam = async () => {
    pendingAnswerId.value = null
    try {
        await exam.value?.finishExam()
        ElMessage.success(t('test.result_submitted_successfully'))
    } catch (error) {
        console.error('Natija yuborishda xatolik:', error)
        ElMessage.error(t('test.result_submission_failed'))
    }
}

// Natija ekranida URL'dagi savollar soni olib tashlanadi: sahifa yangilansa yangi imtihon o'zi boshlanmasin
watch(finished, (isFinished) => {
    if (!isFinished) return
    pendingAnswerId.value = null
    router.replace({ query: {} })
})

const retake = () => {
    exam.value?.cleanup()
    exam.value = null
}

const goToTopics = () => {
    router.push('/')
}

const answerClass = (answerId: string): string => {
    const isAnswered = isCurrentQuestionAnswered.value
    const answer = currentQuestion.value?.answers?.find((a) => a.id === answerId)
    const isSelected = answerId === selectedAnswer.value || answerId === pendingAnswerId.value

    if (isAnswered) {
        if (isSelected) {
            return answer?.isCorrect ? 'border-[#18BB49] bg-[#18BB49] cursor-not-allowed' : 'border-[#FF2D55] bg-[#FF2D55] cursor-not-allowed'
        }

        if (answer?.isCorrect) {
            return 'border-[#18BB49] bg-[#18BB49] cursor-not-allowed'
        }

        return 'border-gray-200 opacity-50 cursor-not-allowed'
    }

    if (isSelected) {
        return 'border-blue-500 bg-blue-500 cursor-pointer hover:shadow-md'
    }

    return 'border-gray-200 bg-[#b6b6b6b0] cursor-pointer hover:border-[#696969] hover:shadow-md'
}

const getPaginationButtonClass = (index: number): string => {
    const status = exam.value?.getQuestionStatus(index)
    const isCurrent = index === currentIndex.value

    let baseClass = ''

    switch (status) {
        case 'correct':
            baseClass = 'bg-green-500 text-white border-green-600'
            break
        case 'incorrect':
            baseClass = 'bg-red-500 text-white border-red-600'
            break
        case 'skipped':
            baseClass = 'bg-gray-300 text-gray-700 border-gray-400'
            break
        default:
            baseClass = 'bg-white text-gray-700 border-gray-300 hover:border-blue-400 hover:bg-blue-50'
    }

    if (isCurrent) {
        baseClass += ' ring-2 ring-blue-500 scale-110'
    }

    return baseClass
}

const handleKeyPress = (event: KeyboardEvent) => {
    if (!exam.value || finished.value || loading.value || shouldIgnoreTestKey(event)) return

    // Tasdiqlash oynasi ochiq: Enter — tasdiqlash, Esc — bekor qilish, F1–F5 — boshqa javobni tanlash
    if (pendingAnswerId.value) {
        if (event.key === 'Enter') {
            event.preventDefault()
            confirmAnswer()
            return
        }
        if (event.key === 'Escape') {
            cancelAnswer()
            return
        }
    }

    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        if (pendingAnswerId.value) return
        event.preventDefault()
        goToQuestion(currentIndex.value + (event.key === 'ArrowRight' ? 1 : -1))
        return
    }

    const index = answerIndexFromKey(event)
    if (index === null) return
    if (event.key.startsWith('F')) event.preventDefault() // F1 — brauzer yordami, F5 — sahifani yangilash
    const answers = currentQuestion.value?.answers || []
    if (answers[index]) {
        pickAnswer(answers[index].id)
    }
}

const getImageUrl = (path: string): string => {
    if (!path) return ''
    return path.startsWith('http') ? path : `https://timedu.uz${path}`
}

onMounted(() => {
    window.addEventListener('keydown', handleKeyPress)
    // Sahifa yangilanganda (URL'da ?count bor) tugatilmagan imtihon davom ettiriladi
    const count = Number(route.query.count)
    if (EXAM_QUESTION_COUNTS.includes(count)) {
        startExam(count, false)
    }
})

onBeforeUnmount(() => {
    window.removeEventListener('keydown', handleKeyPress)
    exam.value?.cleanup()
})
</script>

<style scoped>
button {
    cursor: pointer;
}

button:disabled {
    cursor: not-allowed;
}
.test {
    background-image: url('@/assets/images/cover-image.jpg');
    background-position: center;
    background-size: cover;
    background-repeat: no-repeat;
}
</style>
