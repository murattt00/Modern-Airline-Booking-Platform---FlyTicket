<template>
  <div class="min-h-screen flex flex-col bg-slate-50 font-sans">
    
    <!-- Admin Navbar -->
    <header class="bg-brand-blue text-white shadow-md sticky top-0 z-40">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center justify-between h-16">
          
          <!-- Logo - Returns to /admin -->
          <NuxtLink to="/admin" class="flex items-center gap-2 group transition cursor-pointer">
            <svg class="h-6 w-6 text-brand-red group-hover:scale-110 transition-transform" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M2.5 19H21.5V21H2.5V19ZM13.886 6.30206L20.603 10.1213L19.6133 11.8364L15.5414 9.53036L11.5303 16.4853L8.06602 14.4853L10.372 8.7698L5.59017 6.05929L3 10.5481L1.26795 9.54809L5.33402 2.50853L6.8778 3.3835L6.6433 5.43323L13.886 6.30206Z"></path>
            </svg>
            <span class="text-xl font-extrabold tracking-tight">{{ $t('admin.layout.title') }} <span class="bg-red-600 text-xs px-2 py-0.5 rounded-full ml-1 align-middle">Admin</span></span>
          </NuxtLink>

          <!-- Right Menu (Lang + User) -->
          <div class="flex items-center gap-6">
            <LanguageDropdown />
            
            <div class="relative group cursor-pointer border-l border-white/20 pl-6 flex items-center h-8">
              <div class="w-8 h-8 rounded-full bg-brand-red flex items-center justify-center font-bold shadow-inner">
                {{ userInitials }}
              </div>
              <span class="ml-2 font-medium">{{ user?.name || $t('admin.layout.admin') }}</span>
              <svg class="w-4 h-4 ml-1 opacity-70" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path></svg>
              
              <!-- Dropdown -->
              <div class="absolute top-full right-0 mt-3 w-48 bg-white rounded-xl shadow-xl border border-slate-100 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform origin-top-right">
                <div class="py-2">
                  <div class="px-4 py-2 border-b border-gray-100 mb-1">
                    <p class="text-xs text-gray-500 font-medium">{{ $t('admin.layout.role') }}</p>
                  </div>
                  <button @click="handleLogout" class="w-full text-left px-4 py-2 text-sm text-red-600 font-bold hover:bg-red-50 transition-colors flex items-center">
                    <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
                    {{ $t('admin.layout.logout') }}
                  </button>
                </div>
              </div>
            </div>
          </div>
          
        </div>
      </div>
    </header>

    <!-- Page Content (Dashboard) -->
    <main class="grow">
      <slot />
    </main>

    <!-- Admin Footer -->
    <footer class="bg-white border-t border-gray-200 py-4 text-center">
      <p class="text-xs font-semibold text-slate-500">&copy; {{ new Date().getFullYear() }} FlyTicket Rezervasyon Sistemleri - {{ $t('admin.layout.footer') }}.</p>
    </footer>

  </div>
</template>

<script setup>
import { computed } from 'vue'

const { $t } = useNuxtApp()
const user = useCookie('user')

const userInitials = computed(() => {
  if (!user.value?.name) return 'A'
  return user.value.name.charAt(0).toUpperCase()
})

const handleLogout = () => {
  user.value = null
  navigateTo('/')
}
</script>
