<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 mt-4">
    <div class="mb-8">
      <h1 class="text-3xl sm:text-4xl font-extrabold text-slate-800 tracking-tight">
        {{ $t('myTickets.title') }}
      </h1>
      <p class="text-slate-500 mt-2 text-lg">
        {{ $t('myTickets.desc') }}
      </p>
    </div>

    <!-- Loading State -->
    <div v-if="pending" class="flex justify-center items-center py-20">
      <div class="w-12 h-12 border-4 border-brand-blue border-t-transparent rounded-full animate-spin"></div>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="bg-red-50 text-red-700 p-6 rounded-2xl shadow-sm text-center">
      <p class="font-bold text-lg mb-2">Hata oluştu</p>
      <p>{{ error }}</p>
    </div>

    <!-- Empty State -->
    <div v-else-if="!tickets || tickets.length === 0" class="bg-white rounded-2xl shadow-xl p-10 md:p-16 text-center border border-slate-100 max-w-4xl mx-auto my-12">
      <div class="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-300">
        <svg class="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z"></path></svg>
      </div>
      <h2 class="text-2xl font-bold text-slate-800 mb-3">{{ $t('myTickets.emptyTitle') }}</h2>
      <p class="text-slate-500 mb-8 max-w-md mx-auto">{{ $t('myTickets.emptyDesc') }}</p>
      <NuxtLink to="/" class="inline-flex items-center px-6 py-3 bg-brand-blue text-white rounded-full font-bold shadow hover:bg-blue-700 transition transform hover:-translate-y-[1px]">
        {{ $t('myTickets.searchNew') }}
      </NuxtLink>
    </div>

    <!-- Tickets List -->
    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div v-for="ticket in tickets" :key="ticket.pnr" class="bg-white rounded-2xl shadow-md hover:shadow-xl transition duration-300 overflow-hidden border border-slate-100 flex flex-col group relative">
        <!-- Top Banner / Date -->
        <div class="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center group-hover:bg-brand-blue/5 transition-colors">
          <div class="flex items-center text-brand-red font-bold">
            <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
            {{ new Date(ticket.flight_id.departure_time).toLocaleDateString($i18n.locale, { day: 'numeric', month: 'long', year: 'numeric' }) }}
          </div>
          <span class="text-xs font-semibold px-2.5 py-1 bg-brand-blue/10 text-brand-blue rounded-full">
            {{ ticket.flight_id.flight_id }}
          </span>
        </div>

        <!-- Middle Content / Route -->
        <div class="px-6 py-6 grow flex flex-col justify-center">
          <div class="flex items-center justify-between mb-4">
            <div class="text-lg font-extrabold text-slate-800">{{ ticket.flight_id.from_city?.name }}</div>
            <div class="flex-grow mx-4 relative flex items-center">
              <div class="h-px bg-slate-200 w-full"></div>
              <svg class="h-6 w-6 text-brand-blue absolute left-1/2 transform -translate-x-1/2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path></svg>
            </div>
            <div class="text-lg font-extrabold text-slate-800">{{ ticket.flight_id.to_city?.name }}</div>
          </div>
          
          <div class="flex justify-between items-end mt-4 pt-4 border-t border-slate-100">
            <div>
              <p class="text-xs text-slate-400 mb-0.5">{{ $t('myTickets.passenger') }}</p>
              <p class="text-sm font-semibold text-slate-800">{{ ticket.passenger_name }} {{ ticket.passenger_surname }}</p>
            </div>
            <div class="text-right">
              <p class="text-xs text-slate-400 mb-0.5">{{ $t('myTickets.pnr') }}</p>
              <p class="text-lg font-bold text-brand-red">{{ ticket.pnr }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const { $t } = useNuxtApp()
const user = useCookie('user')
const router = useRouter()

const tickets = ref([])
const pending = ref(true)
const error = ref(null)

onMounted(async () => {
  if (!user.value || !user.value.token) {
    router.push('/')
    return
  }

  try {
    const response = await $fetch('http://localhost:5000/api/tickets/my-flights', {
      headers: {
        Authorization: `Bearer ${user.value.token}`
      }
    })
    tickets.value = response
  } catch (err) {
    error.value = err.data?.message || err.message || 'Biletler yüklenemedi.'
  } finally {
    pending.value = false
  }
})
</script>