<template>
    <div class="p-6 h-full md:h-[calc(100vh-61px)] test">
        <!-- Loading -->
        <div v-if="loading" class="p-6">
            <el-skeleton :rows="5" animated />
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

                <!-- Stats -->
                <div class="mb-6">
                    <p class="text-xl text-white mb-1">
                        {{ t('test.correct_answers') }}: <span class="font-bold text-[#18BB49]">{{ score }}</span> /
                        <span class="text-white">{{ totalQuestions }}</span>
                    </p>
                </div>

                <!-- Buttons -->
                <div class="flex flex-col sm:flex-row justify-center gap-4 mt-6">
                    <el-button type="primary" size="large" class="!px-8 !rounded-full" @click="goToHome"> {{ t('app.home') }} </el-button>
                    <el-button size="large" class="!px-8 !rounded-full !text-white !bg-[#18BB49] !border-none" @click="goToTopics">
                        {{ t('app.ticket_list') }}
                    </el-button>
                </div>
            </div>
        </div>

        <!-- Quiz Content -->
        <div v-else>
            <div class="flex flex-wrap justify-between items-center gap-3 mb-4">
                <div class="flex flex-col gap-2">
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
                    <h1 class="text-xl font-bold capitalize text-white">{{ ticketName || 'Bilet nomi' }}</h1>
                </div>
                <div class="flex items-center gap-4">
                    <el-tag :type="getTimerType()" size="large" class="!text-base !text-[#0061FF] !font-semibold">
                        ⏱ {{ formatTime(timeLeft) }}
                    </el-tag>
                    <FullscreenButton />
                    <button
                        class="text-white hover:text-yellow-300 transition-colors"
                        :class="currentQuestion?.isSaved ? 'text-yellow-300' : 'text-white'"
                        @click="saveQuestion(currentQuestion?.id)"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" class="w-7 h-7" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M6 2a2 2 0 0 0-2 2v18l8-4 8 4V4a2 2 0 0 0-2-2H6z" />
                        </svg>
                    </button>
                    <el-button type="success" size="large" class="flex-1 w-full !ml-0 md:mt-0 !bg-[#18BB49] !border-none" @click="finishExam">
                        {{ t('test.finish_exam') }}
                    </el-button>
                </div>
            </div>

            <div class="border-white bg-[#696969] p-5 rounded-lg shadow-sm border mb-4">
                <p class="text-white font-bold text-lg text-center">
                    {{ currentQuestion?.title?.[lang] || 'Savol yuklanmoqda...' }}
                </p>
            </div>
            <div class="grid md:gap-6 md:grid-cols-3 grid-cols-1">
                <div class="mb-4">
                    <div class="space-y-3 mb-4">
                        <div
                            v-for="(option, i) in currentQuestion?.answers || []"
                            :key="option.id"
                            class="flex items-center gap-3 border rounded-lg transition-all cursor-pointer"
                            :class="answerClass(option.id)"
                            @click="selectAnswer(option.id)"
                        >
                            <span
                                class="font-semibold text-white min-w-[40px] bg-[#696969] w-[40px] self-stretch flex items-center justify-center rounded-tl-lg rounded-bl-lg"
                                >F{{ i + 1 }}.</span
                            >
                            <span class="text-white px-4 py-3 text-lg">{{ option.title?.[lang] }}</span>
                        </div>
                    </div>
                    <el-button v-if="currentQuestion?.info" type="info" class="cursor-pointer" @click="openModal = true">Info</el-button>
                    <el-button
                        size="large"
                        class="flex-1 w-full mt-4 !ml-0"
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
                                class="w-10 h-10 rounded font-semibold transition-all border-2"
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
        <el-dialog v-if="!finished && currentQuestion?.info" v-model="openModal" :title="currentQuestion?.title?.[lang]" width="400px" :modal="true">
            <div class="text-black text-base font-normal">
                {{ currentQuestion?.info?.[lang] }}
            </div>
        </el-dialog>
    </div>
</template>
<script setup lang="ts">
import { answerIndexFromKey, shouldIgnoreTestKey, useExam } from '@/composables'
import FullscreenButton from '@/components/common/FullscreenButton.vue'
import ZoomableImage from '@/components/common/ZoomableImage.vue'
import { ArrowLeftBold, ArrowRightBold, Right } from '@element-plus/icons-vue'
import { useQuestionStore } from '@/stores/questions'
import DefaultImage from '@/assets/images/default-image.svg'
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useExamStore } from '@/stores'
const questionStore = useQuestionStore()
const examStore = useExamStore()
const route = useRoute()
const { t, locale } = useI18n()

const lang = computed(() => locale.value)
const loading = ref(true)
const openModal = ref(false)
const router = useRouter()
const ticket = ref<ReturnType<typeof useExam> | null>(null)
const ticketName = computed(() => route.query.name as string)
const currentQuestion = computed(() => ticket.value?.currentQuestion || null)
const currentIndex = computed(() => ticket.value?.currentIndex ?? 0)
const currentPage = computed(() => ticket.value?.currentPage ?? 1)
const selectedAnswer = computed(() => ticket.value?.selectedAnswer ?? null)
const timeLeft = computed(() => ticket.value?.timeLeft ?? 0)
const finished = computed(() => ticket.value?.finished ?? false)
const score = computed(() => ticket.value?.score ?? 0)
const totalQuestions = computed(() => ticket.value?.totalQuestions ?? 0)
const isCurrentQuestionAnswered = computed(() => ticket.value?.isCurrentQuestionAnswered ?? false)

let advanceTimer: ReturnType<typeof setTimeout> | null = null

const selectAnswer = (answerId: string) => {
    if (isCurrentQuestionAnswered.value || advanceTimer) return
    ticket.value?.selectAnswer(answerId)
    advanceTimer = setTimeout(() => {
        advanceTimer = null
        ticket.value?.nextQuestion()
    }, 500)
}

const nextQuestion = () => {
    if (currentIndex.value >= totalQuestions.value - 1) {
        return
    }
    ticket.value?.nextQuestion()
}

const finishExam = async () => {
    try {
        await ticket.value?.finishExam()
        ElMessage.success(t('test.result_submitted_successfully'))
    } catch (error) {
        console.error('Natija yuborishda xatolik:', error)
        ElMessage.error(t('test.result_submission_failed'))
    }
}

const saveQuestion = async (id: string | undefined) => {
    if (!id) return
    const question = ticket.value?.questions.find((q) => q.id === id)
    if (!question) return
    try {
        const response = await questionStore.savedQuestions({ questionId: id })
        question.isSaved = response.data?.isSaved ?? !question.isSaved
        if (question.isSaved) {
            ElMessage.success('Savol saqlandi!')
        } else {
            ElMessage.info('Savol saqlashdan olib tashlandi')
        }
    } catch (err) {
        ElMessage.error('Saqlashda xatolik!')
    }
}
const goToTopics = () => {
    router.push('/tickets')
}
const goToHome = () => {
    router.push('/')
    examStore.fetchResult()
}

const handlePageChange = (page: number) => {
    goToQuestion(page - 1)
}

// Savollar orasida o'tish (strelka tugmalari, ←/→, raqamli tugmalar).
// Javob tanlangandan keyingi 0,5 soniyada o'tish yo'q — aks holda javob boshqa savolga yozilib ketadi
const goToQuestion = (index: number) => {
    if (advanceTimer || index < 0 || index >= totalQuestions.value) return
    ticket.value?.jumpToQuestion(index)
}

const getImageUrl = (path: string): string => {
    if (!path) return ''
    return path.startsWith('http') ? path : `https://timedu.uz${path}`
}

const formatTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

const getTimerType = () => {
    if (timeLeft.value < 300) return 'danger'
    if (timeLeft.value < 600) return 'warning'
    return 'success'
}

const answerClass = (answerId: string): string => {
    const isAnswered = isCurrentQuestionAnswered.value
    const answer = currentQuestion.value?.answers?.find((a) => a.id === answerId)
    const isSelected = answerId === selectedAnswer.value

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

    return 'border-gray-200 bg-[#b6b6b6b0] cursor-pointer  hover:border-[#696969] hover:shadow-md'
}

const getPaginationButtonClass = (index: number): string => {
    const status = ticket.value?.getQuestionStatus(index)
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
    if (!ticket.value || finished.value || openModal.value || shouldIgnoreTestKey(event)) return

    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault()
        goToQuestion(currentIndex.value + (event.key === 'ArrowRight' ? 1 : -1))
        return
    }

    const index = answerIndexFromKey(event)
    if (index === null) return
    if (event.key.startsWith('F')) event.preventDefault() // F1 — brauzer yordami, F5 — sahifani yangilash
    const answers = currentQuestion.value?.answers || []
    if (answers[index]) {
        selectAnswer(answers[index].id)
    }
}

onMounted(async () => {
    window.addEventListener('keydown', handleKeyPress)
    try {
        const id = route.params.id as string
        await examStore.fetchExamStart({ type: 'TICKET', ticketId: id })
        const sessionId = examStore.exams?.data?.id || examStore.exams?.data?.sessionId
        const timeLimit = examStore.exams?.data?.timeLimit
        const ExamQuestions = examStore.exams?.data?.questions
        if (ExamQuestions && ExamQuestions.length > 0) {
            ticket.value = useExam(ExamQuestions, 'ticket', undefined, sessionId, timeLimit)
        }
    } catch (error) {
        console.error('Error loading questions:', error)
    } finally {
        loading.value = false
    }
})

onBeforeUnmount(() => {
    window.removeEventListener('keydown', handleKeyPress)
    if (advanceTimer) clearTimeout(advanceTimer)
    ticket.value?.cleanup()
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
