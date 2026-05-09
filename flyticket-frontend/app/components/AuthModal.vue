<!-- app/components/AuthModal.vue -->
<template>
  <!-- Background Overlay -->
  <div
    v-if="isOpen"
    class="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
  >
    <!-- Dark Backdrop -->
    <div
      class="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
      @click="closeModal"
    ></div>

    <!-- Modal Container -->
    <div
      class="relative bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden transform transition-all flex flex-col max-h-[90vh]"
    >
      <!-- Header Image / Brand Area (Sticks to Top) -->
      <div class="relative h-32 sm:h-40 bg-gradient-to-r from-brand-blue to-blue-900 shrink-0">
        <div class="absolute inset-0 opacity-20">
          <svg class="h-full w-full" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 200 200"><path d="M0,0h200v200h-200Z" fill="currentColor"/><path d="M0,100c50,0,50,100,100,100s50-100,100-100v-100c-50,0-50-100-100-100s-50,100-100,100Z" fill="#fff" opacity="0.3"/></svg>
        </div>
        <div class="absolute inset-0 flex flex-col items-center justify-center text-white px-6 text-center">
          <h2 class="text-2xl sm:text-3xl font-extrabold tracking-tight">
            FlyTicket
          </h2>
          <p class="text-sm sm:text-base font-medium text-blue-100 mt-1">
            {{ $t('auth.subtitle') }}
          </p>
        </div>
        <!-- Close Button -->
        <button
          @click="closeModal"
          class="absolute top-4 right-4 text-white/80 hover:text-white bg-black/20 hover:bg-black/40 rounded-full p-2 transition-colors focus:outline-none"
        >
          <XMarkIcon class="w-5 h-5" />
        </button>
      </div>

      <!-- Tab Navigation (Sticks below Header) -->
      <div class="flex border-b border-gray-200 bg-white shrink-0">
        <button
          @click="activeTab = 'login'"
          class="flex-1 py-4 text-sm font-semibold text-center focus:outline-none transition-colors"
          :class="[
            activeTab === 'login'
              ? 'text-brand-blue border-b-2 border-brand-blue'
              : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
          ]"
        >
          {{ $t('auth.loginTab') }}
        </button>
        <button
          @click="activeTab = 'register'"
          class="flex-1 py-4 text-sm font-semibold text-center focus:outline-none transition-colors"
          :class="[
            activeTab === 'register'
              ? 'text-brand-red border-b-2 border-brand-red'
              : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
          ]"
        >
          {{ $t('auth.registerTab') }}
        </button>
      </div>

      <!-- Scrollable Form Area -->
      <div class="p-6 sm:p-8 overflow-y-auto grow">
        
        <!-- Login Form -->
        <form v-if="activeTab === 'login'" @submit.prevent="handleLogin" class="space-y-5">
          <div class="text-center mb-6">
            <h3 class="text-xl font-bold text-gray-900">{{ $t('auth.loginTitle') }}</h3>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">{{ $t('auth.email') }}</label>
            <input
              v-model="loginForm.email"
              type="email"
              required
              class="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-brand-blue focus:border-brand-blue transition-colors text-gray-900 placeholder-gray-400"
              :placeholder="$t('auth.emailPlaceholder')"
            />
          </div>

          <div>
            <div class="flex justify-between items-center mb-1">
              <label class="block text-sm font-medium text-gray-700">{{ $t('auth.password') }}</label>
              <a href="#" class="text-sm font-medium text-brand-blue hover:text-blue-800 transition-colors">{{ $t('auth.forgotPassword') }}</a>
            </div>
            <input
              v-model="loginForm.password"
              type="password"
              required
              class="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-brand-blue focus:border-brand-blue transition-colors text-gray-900"
              placeholder="••••••••"
            />
          </div>

          <!-- Error Alert -->
          <div v-if="loginError" class="p-3 bg-red-50 text-red-700 text-sm rounded-lg flex items-center">
            <ExclamationCircleIcon class="w-5 h-5 mr-2 shrink-0" />
            {{ loginError }}
          </div>

          <button
            type="submit"
            :disabled="isLoading"
            class="w-full py-3 px-4 bg-brand-blue hover:bg-blue-700 text-white rounded-lg font-bold text-lg shadow-md transition-all hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-blue disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center"
          >
            <span v-if="isLoading" class="inline-block animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full mr-2"></span>
            {{ $t('auth.loginBtn') }}
          </button>
        </form>

        <!-- Register Form -->
        <form v-if="activeTab === 'register'" @submit.prevent="handleRegister" class="space-y-5">
           <div class="text-center mb-6">
            <h3 class="text-xl font-bold text-gray-900">{{ $t('auth.registerTitle') }}</h3>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">{{ $t('auth.fullName') }}</label>
            <input
              v-model="registerForm.name"
              type="text"
              required
              class="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-brand-red focus:border-brand-red transition-colors text-gray-900 placeholder-gray-400"
              :placeholder="$t('auth.namePlaceholder')"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">{{ $t('auth.email') }}</label>
            <input
              v-model="registerForm.email"
              type="email"
              required
              class="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-brand-red focus:border-brand-red transition-colors text-gray-900 placeholder-gray-400"
              :placeholder="$t('auth.emailPlaceholder')"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">{{ $t('auth.password') }}</label>
            <input
              v-model="registerForm.password"
              type="password"
              required
              class="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-brand-red focus:border-brand-red transition-colors text-gray-900"
              placeholder="••••••••"
            />
          </div>

          <!-- Error/Success Alerts -->
          <div v-if="registerError" class="p-3 bg-red-50 text-red-700 text-sm rounded-lg flex items-center">
            <ExclamationCircleIcon class="w-5 h-5 mr-2 shrink-0" />
            {{ registerError }}
          </div>
          <div v-if="registerSuccess" class="p-3 bg-green-50 text-green-700 text-sm rounded-lg flex items-center">
             <CheckCircleIcon class="w-5 h-5 mr-2 shrink-0" />
             Kayıt başarılı! Lütfen giriş yapın.
          </div>

          <button
            type="submit"
            :disabled="isLoading"
            class="w-full py-3 px-4 bg-brand-red hover:bg-red-700 text-white rounded-lg font-bold text-lg shadow-md transition-all hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-red disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center"
          >
            <span v-if="isLoading" class="inline-block animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full mr-2"></span>
            {{ $t('auth.registerBtn') }}
          </button>

           <p class="text-center text-xs text-gray-500 mt-4 leading-relaxed">
            {{ $t('auth.termsText1') }} <a href="#" class="text-brand-blue hover:underline">{{ $t('auth.termsLink') }}</a> {{ $t('auth.and') }} <a href="#" class="text-brand-blue hover:underline">{{ $t('auth.privacyLink') }}</a>{{ $t('auth.termsText2') }}
          </p>
        </form>

      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:modelValue', 'login-success'])

const isOpen = ref(props.modelValue)

watch(() => props.modelValue, (newVal) => {
  isOpen.value = newVal
})

const closeModal = () => {
  isOpen.value = false
  emit('update:modelValue', false)
  resetForms()
}

const activeTab = ref('login') // 'login' or 'register'

const isLoading = ref(false)

// Forms
const loginForm = ref({ email: '', password: '' })
const registerForm = ref({ name: '', email: '', password: '' })

// Notifications
const loginError = ref('')
const registerError = ref('')
const registerSuccess = ref(false)

const resetForms = () => {
  loginForm.value = { email: '', password: '' }
  registerForm.value = { name: '', email: '', password: '' }
  loginError.value = ''
  registerError.value = ''
  registerSuccess.value = false
}

// Ensure error clears when tab changes
watch(activeTab, () => {
  loginError.value = ''
  registerError.value = ''
  registerSuccess.value = false
})

const { $t } = useNuxtApp()

// Mock Handlers
const handleLogin = async () => {
  isLoading.value = true
  loginError.value = ''

  try {
    const data = await $fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      body: { 
        identifier: loginForm.value.email, 
        password: loginForm.value.password 
      }
    })
    
    const userData = {
      name: data.name || data.username || 'Kullanıcı',
      surname: data.surname || '',
      email: data.email || data.username,
      role: data.role || 'user',
      token: data.token
    }
    emit('login-success', userData)
    closeModal()
  } catch (error) {
     loginError.value = error.data?.message || 'Giriş yapılamadı.'
  } finally {
    isLoading.value = false
  }
}

const handleRegister = async () => {
  isLoading.value = true
  registerError.value = ''
  registerSuccess.value = false

  try {
    if(registerForm.value.password.length < 6) {
      throw new Error('Şifre en az 6 karakter olmalıdır.')
    }
    
    const nameParts = registerForm.value.name.trim().split(' ')
    const surname = nameParts.length > 1 ? nameParts.pop() : ''
    const name = nameParts.join(' ') || registerForm.value.name

    await $fetch('http://localhost:5000/api/users/register', {
      method: 'POST',
      body: {
        name,
        surname,
        email: registerForm.value.email,
        password: registerForm.value.password
      }
    })

    // Success
    registerSuccess.value = true
    // Switch to login tab after brief delay for better UX
    setTimeout(() => {
      activeTab.value = 'login'
      loginForm.value.email = registerForm.value.email
      registerForm.value = { name: '', email: '', password: '' }
    }, 1500)

  } catch (error) {
     registerError.value = error.data?.message || error.message || 'Kayıt işlemi başarısız.'
  } finally {
    isLoading.value = false
  }
}

// Icons (Heroicons outline placeholders - minimal SVG implementation for standalone component)
import { defineComponent } from 'vue'

const XMarkIcon = defineComponent({
  template: `<svg fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>`
})
const ExclamationCircleIcon = defineComponent({
  template: `<svg fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>`
})
const CheckCircleIcon = defineComponent({
  template: `<svg fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>`
})

</script>