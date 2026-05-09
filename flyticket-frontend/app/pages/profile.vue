<template>
  <div class="h-[75vh] flex items-center justify-center -translate-y-4">
    <div class="max-w-md w-full mx-4 sm:mx-auto bg-white rounded-2xl shadow-xl border border-slate-100 px-8 py-10">
      
      <div class="text-center mb-8">
        <h1 class="text-2xl sm:text-3xl font-extrabold text-slate-800">{{ $t('profileSettings.title') }}</h1>
        <p class="text-sm text-slate-500 mt-2">{{ $t('profileSettings.desc') }}</p>
      </div>

      <form @submit.prevent="handleUpdateProfile" class="space-y-5">
        
        <!-- Personal Info Section -->
        <div class="space-y-4">
          <h2 class="text-sm font-bold text-brand-blue uppercase tracking-wider mb-2">{{ $t('profileSettings.personalInfo') }}</h2>
          
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('profileSettings.name') }}</label>
            <input 
              v-model="form.name" 
              type="text" 
              required 
              class="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-brand-blue focus:border-brand-blue transition-colors text-slate-900 placeholder-slate-400"
              :placeholder="$t('profileSettings.namePlaceholder')"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('profileSettings.email') }}</label>
            <input 
              v-model="form.email" 
              type="email" 
              required 
              class="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-brand-blue focus:border-brand-blue transition-colors text-slate-900 placeholder-slate-400 bg-slate-50"
            />
          </div>
        </div>

        <hr class="border-slate-100 my-6" />

        <!-- Password Section -->
        <div class="space-y-4">
          <h2 class="text-sm font-bold text-brand-red uppercase tracking-wider mb-2">{{ $t('profileSettings.passwordUpdate') }}</h2>
          
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('profileSettings.newPassword') }}</label>
            <input 
              v-model="form.password" 
              type="password" 
              class="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-brand-red focus:border-brand-red transition-colors text-slate-900 placeholder-slate-400"
              :placeholder="$t('profileSettings.newPasswordPlaceholder')"
            />
          </div>
        </div>

        <!-- Alerts -->
        <div v-if="successMsg" class="p-3 bg-green-50 text-green-700 text-sm rounded-lg flex items-center mt-4 border border-green-100">
           <svg class="w-5 h-5 mr-2 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          {{ successMsg }}
        </div>
        
        <div v-if="errorMsg" class="p-3 bg-red-50 text-red-700 text-sm rounded-lg flex items-center mt-4 border border-red-100">
           <svg class="w-5 h-5 mr-2 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          {{ errorMsg }}
        </div>

        <!-- Submit -->
        <div class="pt-4">
          <button 
            type="submit" 
            :disabled="isLoading"
            class="w-full h-12 flex items-center justify-center bg-brand-blue text-white rounded-full font-bold shadow-md hover:bg-blue-700 transition transform hover:-translate-y-[1px] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-blue disabled:opacity-70 disabled:cursor-not-allowed"
          >
            <span v-if="isLoading" class="inline-block animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full mr-2"></span>
            {{ $t('profileSettings.saveBtn') }}
          </button>
        </div>

      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const { $t } = useNuxtApp()
const user = useCookie('user')
const router = useRouter()

const form = ref({
  name: '',
  email: '',
  password: ''
})

const isLoading = ref(false)
const successMsg = ref('')
const errorMsg = ref('')

onMounted(() => {
  if (!user.value || !user.value.token) {
    router.push('/')
    return
  }
  
  form.value.name = user.value.name || ''
  form.value.email = user.value.email || ''
})

const handleUpdateProfile = async () => {
  isLoading.value = true
  successMsg.value = ''
  errorMsg.value = ''

  try {
    const payload = {
      name: form.value.name,
      email: form.value.email,
    }
    if (form.value.password) {
      payload.password = form.value.password
    }

    const data = await $fetch('http://localhost:5000/api/users/profile', {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${user.value.token}`
      },
      body: payload
    })

    // Update cookie state preserving token securely
    user.value = {
      ...user.value,
      name: data.name,
      email: data.email
    }

    successMsg.value = $t('profileSettings.success')
    form.value.password = '' // Reset password field on success
    
    // Clear success message after 3 seconds
    setTimeout(() => {
      successMsg.value = ''
    }, 3000)

  } catch (err) {
    errorMsg.value = err.data?.message || err.message || $t('profileSettings.error')
  } finally {
    isLoading.value = false
  }
}
</script>