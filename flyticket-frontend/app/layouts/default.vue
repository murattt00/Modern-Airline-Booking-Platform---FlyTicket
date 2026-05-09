<template>
  <div class="min-h-screen flex flex-col font-sans">
    <!-- App Header -->
    <header class="bg-gradient-to-r from-brand-blue to-blue-900 shadow-md sticky top-0 z-50 transition-all duration-300">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between h-20 items-center">
          
          <!-- Logo Section -->
          <div class="flex-shrink-0 flex items-center">
            <NuxtLink to="/" class="text-2xl font-extrabold text-white flex items-center group relative z-20">
              <svg class="h-8 w-8 mr-2 text-brand-red transition-transform group-hover:scale-110 duration-300" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M2.5 19H21.5V21H2.5V19ZM13.886 6.30206L20.603 10.1213L19.6133 11.8364L15.5414 9.53036L11.5303 16.4853L8.06602 14.4853L10.372 8.7698L5.59017 6.05929L3 10.5481L1.26795 9.54809L5.33402 2.50853L6.8778 3.3835L6.6433 5.43323L13.886 6.30206Z"></path>
              </svg>
              FlyTicket
            </NuxtLink>
          </div>

          <!-- Center Navigation Links (Desktop) -->
          <nav class="hidden md:flex space-x-8 absolute left-1/2 transform -translate-x-1/2">
            <NuxtLink to="/" class="text-gray-200 hover:text-white font-medium transition-colors duration-200 border-b-2 border-transparent hover:border-brand-redLight py-1 flex items-center group">
              {{ $t('nav.flights') }}
            </NuxtLink>
            <NuxtLink to="/campaigns" class="text-gray-200 hover:text-white font-medium transition-colors duration-200 border-b-2 border-transparent hover:border-brand-redLight py-1 flex items-center group">
              {{ $t('nav.campaigns') }}
            </NuxtLink>
            <NuxtLink to="/about" class="text-gray-200 hover:text-white font-medium transition-colors duration-200 border-b-2 border-transparent hover:border-brand-redLight py-1 flex items-center group">
              {{ $t('nav.about') }}
            </NuxtLink>
            <NuxtLink to="/help" class="text-gray-200 hover:text-white font-medium transition-colors duration-200 border-b-2 border-transparent hover:border-brand-redLight py-1 flex items-center group">
              {{ $t('nav.help') }}
            </NuxtLink>
          </nav>

          <!-- Right Utilities & CTA (Desktop) -->
          <div class="hidden md:flex items-center space-x-6 relative z-20">
            <!-- Region/Currency Dropdown Component -->
            <LanguageDropdown />

            <!-- Login / Profile Area -->
            <div class="relative">
              <button 
                v-if="!user" 
                @click="isAuthOpen = true" 
                class="flex items-center text-sm font-medium text-gray-200 hover:text-white transition-colors duration-200 group py-2"
              >
                <svg class="h-5 w-5 mr-1 text-gray-300 group-hover:text-white transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                </svg>
                {{ $t('nav.login') }}
              </button>

              <!-- Logged In State Dropdown -->
              <div v-else class="relative group">
                <button class="flex items-center text-sm font-medium text-white transition-colors duration-200 py-2">
                  <div class="w-7 h-7 bg-brand-red rounded-full flex items-center justify-center text-xs font-bold mr-2 shadow-inner">
                    {{ user.name.charAt(0).toUpperCase() }}
                  </div>
                  {{ user.name }}
                  <svg class="h-4 w-4 ml-1 opacity-70" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path></svg>
                </button>
                
                <div class="absolute right-0 mt-0 w-56 bg-white rounded-xl shadow-xl py-2 border border-slate-100 z-50 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform translate-y-2 group-hover:translate-y-0">
                  <div class="px-4 py-3 border-b border-slate-100 mb-1 bg-slate-50 rounded-t-xl -mt-2">
                    <p class="text-xs text-slate-500 mb-0.5">{{ $t('nav.welcome') }}</p>
                    <p class="text-sm font-bold text-slate-800 truncate">{{ user.email }}</p>
                  </div>
                  
                  <!-- Admin Linkleri -->
                  <template v-if="user.role === 'admin'">
                    <a href="http://localhost:5000" class="block px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 hover:text-brand-blue font-medium transition">
                      <span class="flex items-center"><svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"></path></svg> Admin Paneli</span>
                    </a>
                  </template>

                  <!-- Müşteri Linkleri -->
                  <template v-else>
                    <NuxtLink to="/my-tickets" class="block px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 hover:text-brand-blue font-medium transition">
                       <span class="flex items-center"><svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z"></path></svg> {{ $t('nav.myTickets') }}</span>
                    </NuxtLink>
                    <NuxtLink to="/profile" class="block px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 hover:text-brand-blue font-medium transition">
                       <span class="flex items-center"><svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg> {{ $t('nav.profileSettings') }}</span>
                    </NuxtLink>
                  </template>
                  <div class="border-t border-slate-100 my-1"></div>
                  <button @click="handleLogout" class="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 font-bold transition flex items-center rounded-b-xl">
                    <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
                    {{ $t('nav.logout') }}
                  </button>
                </div>
              </div>
            </div>

            <!-- PNR Button -->
            <NuxtLink to="/pnr" class="flex items-center bg-brand-red text-white px-5 py-2.5 rounded-full font-bold shadow hover:shadow-lg hover:bg-brand-redLight transition-all transform hover:-translate-y-[1px]">
              <svg class="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
              </svg>
              {{ $t('nav.pnr') }}
            </NuxtLink>
          </div>

          <!-- Mobile Hamburger Icon -->
          <div class="md:hidden flex items-center">
            <button @click="isMobileMenuOpen = !isMobileMenuOpen" type="button" class="text-white hover:text-gray-200 focus:outline-none transition-colors">
              <svg class="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path v-if="!isMobileMenuOpen" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path>
                <path v-else stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
              </svg>
            </button>
          </div>

        </div>
      </div>

      <!-- Mobile Dropdown Drawer -->
      <div v-show="isMobileMenuOpen" class="md:hidden bg-blue-900 border-t border-blue-800 transition-all duration-300">
        <div class="px-2 pt-2 pb-3 space-y-1 sm:px-3">
          <NuxtLink to="/" class="text-white block px-3 py-2 rounded-md text-base font-medium hover:bg-brand-blue transition-colors">Uçak Bileti</NuxtLink>
          <NuxtLink to="/campaigns" class="text-gray-300 block px-3 py-2 rounded-md text-base font-medium hover:text-white hover:bg-brand-blue transition-colors">Kampanyalar</NuxtLink>
          <NuxtLink to="/about" class="text-gray-300 block px-3 py-2 rounded-md text-base font-medium hover:text-white hover:bg-brand-blue transition-colors">Hakkımızda</NuxtLink>
          <NuxtLink to="/help" class="text-gray-300 block px-3 py-2 rounded-md text-base font-medium hover:text-white hover:bg-brand-blue transition-colors">Yardım</NuxtLink>
        </div>
        <div class="pt-4 pb-4 border-t border-blue-800">
          <div class="flex items-center px-5 space-x-6">
            <button class="flex items-center font-medium text-gray-300 hover:text-white transition-colors">
              <svg class="h-5 w-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
              TR
            </button>
            <button class="flex items-center font-medium text-gray-300 hover:text-white transition-colors">
              <svg class="h-5 w-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
              </svg>
              Giriş Yap
            </button>
          </div>
          <div class="mt-4 px-5">
            <NuxtLink to="/pnr" class="w-full flex items-center justify-center bg-brand-red text-white px-5 py-2.5 rounded-full font-bold shadow hover:bg-brand-redLight transition-colors">
              <svg class="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
              </svg>
              PNR Sorgula
            </NuxtLink>
          </div>
        </div>
      </div>
    </header>

    <!-- Main Content Area -->
    <main class="flex-grow bg-slate-50">
      <slot />
    </main>

    <!-- App Footer -->
    <footer class="bg-slate-900 text-slate-400 py-8 border-t-[6px] border-brand-red">
      <div class="max-w-7xl mx-auto px-4 text-center">
        <div class="flex flex-col md:flex-row justify-between items-center md:items-start mb-8 gap-6 border-b border-slate-700 pb-8">
          <!-- Logo & Info -->
          <div class="text-left flex flex-col items-center md:items-start">
             <div class="text-xl font-extrabold text-white flex items-center mb-2">
                <svg class="h-6 w-6 mr-2 text-brand-red" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M2.5 19H21.5V21H2.5V19ZM13.886 6.30206L20.603 10.1213L19.6133 11.8364L15.5414 9.53036L11.5303 16.4853L8.06602 14.4853L10.372 8.7698L5.59017 6.05929L3 10.5481L1.26795 9.54809L5.33402 2.50853L6.8778 3.3835L6.6433 5.43323L13.886 6.30206Z"></path></svg>
                FlyTicket
             </div>
             <p class="text-sm max-w-xs">{{ $t('footer.subtitle') }}</p>
          </div>

          <!-- Shortcuts -->
          <div class="flex gap-12 text-sm text-left">
            <div>
              <h4 class="text-white font-semibold mb-3">{{ $t('footer.explore') }}</h4>
              <ul class="space-y-2">
                <li><NuxtLink to="/flights" class="hover:text-white transition">{{ $t('footer.allFlights') }}</NuxtLink></li>
                <li><NuxtLink to="/" class="hover:text-white transition">{{ $t('footer.popularRoutes') }}</NuxtLink></li>
                <li><NuxtLink to="/campaigns" class="hover:text-white transition">{{ $t('nav.campaigns') }}</NuxtLink></li>
              </ul>
            </div>
            <div>
               <h4 class="text-white font-semibold mb-3">{{ $t('footer.support') }}</h4>
              <ul class="space-y-2">
                <li><NuxtLink to="/help" class="hover:text-white transition">{{ $t('footer.contact') }}</NuxtLink></li>
                <li><NuxtLink to="/help" class="hover:text-white transition">{{ $t('footer.customerRelations') }}</NuxtLink></li>
                <li><NuxtLink to="/help" class="hover:text-white transition">{{ $t('footer.faq') }}</NuxtLink></li>
              </ul>
            </div>
          </div>
        </div>

        <p class="mb-2 font-medium flex items-center justify-center gap-2">
          &copy; {{ new Date().getFullYear() }} {{ $t('footer.rights') }}
        </p>
        <p class="text-xs font-light text-slate-500">{{ $t('footer.project') }}</p>
      </div>
    </footer>

    <!-- Authenticate Modal Component Overlay -->
    <AuthModal v-model="isAuthOpen" @login-success="handleAuthSuccess" />

  </div>
</template>

<script setup>
import { ref } from 'vue'

// Keeps track of mobile menu open/close state
const isMobileMenuOpen = ref(false)

// Auth States
const isAuthOpen = ref(false)
const user = useCookie('user', { default: () => null }) // Persisted state

const handleAuthSuccess = (userData) => {
  user.value = userData
  console.log('Oturum başarıyla açıldı:', userData)
  if (userData.role === 'admin') {
    useRouter().push('/admin')
  }
}

const handleLogout = () => {
  user.value = null
  console.log('Oturum kapatıldı')
}
</script>
