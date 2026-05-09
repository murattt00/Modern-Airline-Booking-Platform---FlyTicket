<template>
  <div class="min-h-screen py-8 px-4 bg-slate-50">        
    <div v-if="searchResults === null" class="h-[75vh] flex items-center justify-center -translate-y-4">        
      <div class="max-w-md w-full mx-4 sm:mx-auto bg-white rounded-2xl shadow-xl border border-slate-100 p-8">

        <div class="text-center mb-8">
          <div class="inline-flex items-center justify-center h-16 w-16 rounded-full bg-brand-red bg-opacity-10 text-brand-red mb-4">
            <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
          </div>
          <h2 class="text-3xl font-extrabold text-brand-blue">{{ $t('pnr.title') }}</h2>    
          <p class="text-slate-500 mt-2 text-sm px-2">
            {{ $t('pnr.desc') }}
          </p>
        </div>

        <form @submit.prevent="handlePnrSearch" class="space-y-6">
          <div class="text-left">
            <label class="block text-sm font-bold text-slate-700 mb-2">
              {{ $t('pnr.pnrLabel') }}
            </label>
            <input
              v-model="pnrForm.pnr"
              type="text"
              :placeholder="$t('pnr.pnrPlaceholder')"
              class="w-full px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-blue focus:border-transparent transition text-lg uppercase shadow-inner bg-slate-50"
              required
              minlength="6"
              maxlength="6"
            />
          </div>

          <div class="text-left">
            <label class="block text-sm font-bold text-slate-700 mb-2">
              {{ $t('pnr.surnameLabel') }}
            </label>
            <input
              v-model="pnrForm.surname"
              type="text"
              :placeholder="$t('pnr.surnamePlaceholder')"
              class="w-full px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-blue focus:border-transparent transition text-lg uppercase shadow-inner bg-slate-50"
              required
            />
          </div>

          <button
            type="submit"
            :disabled="isLoading"
            class="w-full bg-brand-blue text-white font-bold text-lg rounded-xl py-3.5 hover:bg-blue-800 transition shadow hover:shadow-lg mt-4 flex justify-center items-center disabled:opacity-70 disabled:cursor-not-allowed"
          >
            <span v-if="!isLoading">{{ $t('pnr.findTicket') }}</span>
            <svg v-else class="animate-spin h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
          </button>
        </form>
      </div>
    </div>

    <!-- Search Results -->
    <div v-else class="max-w-4xl mx-auto">
      <button @click="resetSearch" class="mb-4 bg-white border border-slate-200 px-4 py-2 rounded-lg text-brand-blue font-bold shadow-sm hover:shadow hover:text-blue-800 transition flex items-center gap-2">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
        {{ $t('pnr.backButton') || 'Geri Dön' }}
      </button>

      <div class="bg-white rounded-2xl shadow-xl border border-slate-100 p-8">
        <div class="text-center mb-8 pb-6 border-b border-slate-100">
          <div class="inline-flex items-center justify-center h-12 w-12 rounded-full bg-green-100 text-green-600 mb-4">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
          </div>
          <h2 class="text-2xl font-bold text-slate-800">{{ $t('pnr.ticketsFound') }}</h2>
          <p class="text-slate-500 mt-2 text-lg">PNR: <span class="font-bold text-brand-red">{{ searchResults.pnr }}</span></p>
        </div>

        <!-- Render Flights -->
        <div v-for="(flightGroup, fIndex) in groupedFlights" :key="flightGroup.flight._id" class="mb-10 last:mb-0">
          <div class="flex items-center justify-between mb-4">
             <h3 class="text-xl font-extrabold" :class="fIndex === 0 ? 'text-brand-blue' : 'text-brand-red'">
               {{ fIndex === 0 ? $t('pnr.outboundFlight') : $t('pnr.returnFlight') }}
             </h3>
             <span class="text-sm font-semibold bg-slate-100 px-3 py-1 rounded-full text-slate-600">
               {{ flightGroup.flight.from_city?.city_name }} → {{ flightGroup.flight.to_city?.city_name }}
             </span>
          </div>

          <div class="space-y-4">
            <div v-for="(ticket, tIndex) in flightGroup.tickets" :key="ticket._id" class="border border-slate-200 rounded-lg p-4 hover:shadow-md transition bg-slate-50">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <p class="text-xs font-bold text-slate-400 mb-1">{{ $t('pnr.passengerPrefix') }} {{ tIndex + 1 }}</p>
                  <p class="font-bold text-slate-800 text-lg capitalize">{{ ticket.passenger_name }} {{ ticket.passenger_surname }}</p>
                  <p class="text-sm text-slate-600">{{ ticket.passenger_email }}</p>
                </div>
                <div class="sm:text-right">
                  <p class="text-xs font-bold text-slate-400 mb-1">{{ $t('pnr.seatPrice') }}</p>
                  <p class="font-black text-xl text-slate-800">{{ ticket.seat_number }} <span class="text-lg font-medium text-slate-500">| {{ ticket.final_price }} ₺</span></p>
                  <p class="text-sm font-medium text-brand-blue mt-1">{{ $t('pnr.ticketNo') }} {{ ticket.ticket_id }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Flight Info Summary -->
        <div v-if="groupedFlights.length > 0" class="mt-8 pt-8 border-t-2 border-dashed border-slate-200">
          <h3 class="font-bold text-slate-800 mb-6 text-lg">{{ $t('pnr.flightSummary') }}</h3>
          
          <div class="space-y-6">
            <div v-for="(flightGroup, fIndex) in groupedFlights" :key="'summary-'+flightGroup.flight._id" class="grid grid-cols-1 md:grid-cols-3 gap-4 text-center items-center bg-slate-50 p-4 rounded-xl border border-slate-100">
              <div>
                <p class="text-xs font-extrabold text-slate-400 mb-1">{{ fIndex === 0 ? $t('pnr.departureOut') : $t('pnr.departureRet') }}</p>
                <p class="font-bold text-lg text-brand-blue">{{ flightGroup.flight.from_city?.city_name }}</p>
                <p class="text-sm font-medium text-slate-600">{{ formatDate(flightGroup.flight.departure_time) }}</p>
              </div>
              <div class="hidden md:flex justify-center text-slate-300">
                <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
              </div>
              <div>
                 <div class="md:hidden flex justify-center text-slate-300 my-2">
                    <svg class="w-6 h-6 rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
                 </div>
                <p class="text-xs font-extrabold text-slate-400 mb-1">{{ $t('pnr.arrival') }}</p>
                <p class="font-bold text-lg text-brand-blue">{{ flightGroup.flight.to_city?.city_name }}</p>
                <p class="text-sm font-medium text-slate-600">{{ formatDate(flightGroup.flight.arrival_time) }}</p>
              </div>
            </div>
          </div>
          
          <div class="mt-8 pt-6 border-t border-slate-100 flex justify-between items-end">
             <div>
                <p class="text-slate-500 font-medium">{{ $t('pnr.totalTickets', { count: searchResults.tickets.length }) }}</p>
             </div>
             <div class="text-right">
                <p class="text-xs font-extrabold text-slate-500 mb-1">{{ $t('pnr.totalPayment') }}</p>
                <p class="font-black text-3xl text-brand-red">{{ searchResults.tickets.reduce((sum, t) => sum + t.final_price, 0) }} ₺</p>
             </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'

const router = useRouter()
const route = useRoute()
const { $t, $locale } = useNuxtApp()

const formatDate = (dateValue) => {
  const currentLocale = $locale.value === 'en' ? 'en-US' : 'tr-TR'
  return new Date(dateValue).toLocaleString(currentLocale, { 
    day: 'numeric', 
    month: 'short', 
    year: 'numeric', 
    hour: '2-digit', 
    minute: '2-digit' 
  })
}

useHead({
  title: 'Bilet Sorgulama - FlyTicket'
})

const isLoading = ref(false)
const searchResults = ref(null)
const pnrForm = ref({
  pnr: route.query.pnr || '',
  surname: route.query.surname || ''
})

// Group matched tickets by flight ID and sort them by departure time so Outbound falls first
const groupedFlights = computed(() => {
  if (!searchResults.value || !searchResults.value.tickets || searchResults.value.tickets.length === 0) return []
  
  const groups = {}
  searchResults.value.tickets.forEach(ticket => {
    const flightId = ticket.flight_id?._id
    if (!flightId) return
    
    if (!groups[flightId]) {
      groups[flightId] = {
        flight: ticket.flight_id,
        tickets: []
      }
    }
    groups[flightId].tickets.push(ticket)
  })
  
  return Object.values(groups).sort((a, b) => {
    return new Date(a.flight.departure_time).getTime() - new Date(b.flight.departure_time).getTime()
  })
})

// If prefilled from booking page, auto-search
if (pnrForm.value.pnr && pnrForm.value.surname) {
  handlePnrSearch()
}

const handlePnrSearch = async () => {
  if (!pnrForm.value.pnr || !pnrForm.value.surname) {
    alert('Lütfen PNR ve Soyadı giriniz')
    return
  }

  isLoading.value = true
  searchResults.value = null

  try {
    const response = await fetch(`http://localhost:5000/api/tickets/search?pnr=${pnrForm.value.pnr.toUpperCase()}&surname=${pnrForm.value.surname}`)
    const result = await response.json()

    if (!response.ok) {
      alert(`Hata: ${result.message}`)
      isLoading.value = false
      return
    }

    searchResults.value = result
    isLoading.value = false
  } catch (err) {
    console.error('Search error:', err)
    alert('Arama sırasında hata oluştu. Lütfen tekrar deneyin.')
    isLoading.value = false
  }
}

const resetSearch = () => {
  searchResults.value = null
  pnrForm.value.pnr = ''
  pnrForm.value.surname = ''
}
</script>