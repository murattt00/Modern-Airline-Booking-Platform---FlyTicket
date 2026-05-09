<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <div class="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex flex-col md:flex-row items-start md:items-center justify-between mb-6 gap-4">
      <div>
        <h2 class="text-2xl font-bold text-brand-blue">
          <!-- Gidiş mi, Dönüş mü başlığı -->
          <span v-if="isSelectingReturn" class="text-brand-red">{{ $t('flights.returnLabel') }} </span>
          <span v-else-if="isRoundTrip" class="text-brand-blue">{{ $t('flights.outboundLabel') }} </span>
          {{ fromLabel }} <span class="text-slate-400 mx-2">→</span> {{ toLabel }}
        </h2>
        <p class="text-slate-500 mt-1 flex items-center">
          <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
          {{ formattedDeparture }} <span v-if="isRoundTrip && !isSelectingReturn" class="ml-2 font-medium bg-slate-100 px-2 py-0.5 rounded text-xs">- {{ $t('flights.roundtrip') }} {{ $t('flights.returnLabel') }} ({{ formattedReturn }})</span>
        </p>
      </div>
      <button @click="$router.push('/')" class="text-brand-blue font-semibold hover:text-brand-red transition text-sm whitespace-nowrap bg-blue-50 px-4 py-2 rounded-lg">
        {{ $t('flights.changeSearch') || 'Aramayı Değiştir' }}
      </button>
    </div>

    <!-- Date Slider -->
    <div class="flex items-center justify-between bg-white rounded-xl shadow-sm border border-slate-100 mb-8 overflow-hidden">
      <button 
        @click="changeDate(prevDateVal)" 
        :disabled="!canGoPrev"
        class="p-4 bg-slate-50 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-slate-500 hover:text-brand-blue focus:outline-none"
      >
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path></svg>
      </button>

      <div class="flex-1 grid grid-cols-3 divide-x divide-slate-100 text-center">
        <!-- Prev Day -->
        <button 
          @click="changeDate(prevDateVal)" 
          :disabled="!canGoPrev"
          class="py-3 px-2 flex flex-col items-center justify-center hover:bg-slate-50 transition-colors disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent"
        >
          <span class="text-xs text-slate-500 mb-1">{{ $t('flights.prevDay') }}</span>
          <span class="text-sm font-medium text-slate-700">{{ formatDate(prevDateVal) }}</span>
        </button>

        <!-- Current Day -->
        <div class="py-3 px-2 flex flex-col items-center justify-center bg-brand-blue text-white relative">
          <div class="absolute -top-2 left-1/2 transform -translate-x-1/2 w-4 h-4 bg-brand-blue rotate-45"></div>
          <span class="text-xs text-blue-100 mb-1 opacity-90 relative z-10">{{ $t('flights.selectedDay') }}</span>
          <span class="text-sm font-bold relative z-10">{{ formatDate(departureDate) }}</span>
        </div>

        <!-- Next Day -->
        <button 
          @click="changeDate(nextDateVal)" 
          class="py-3 px-2 flex flex-col items-center justify-center hover:bg-slate-50 transition-colors"
        >
          <span class="text-xs text-slate-500 mb-1">{{ $t('flights.nextDay') }}</span>
          <span class="text-sm font-medium text-slate-700">{{ formatDate(nextDateVal) }}</span>
        </button>
      </div>

      <button 
        @click="changeDate(nextDateVal)" 
        class="p-4 bg-slate-50 hover:bg-slate-100 transition-colors text-slate-500 hover:text-brand-blue focus:outline-none"
      >
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path></svg>
      </button>
    </div>

    <div v-if="isLoading" class="text-center py-20">
      <svg class="animate-spin h-10 w-10 text-brand-blue mx-auto mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
      <p class="text-slate-500 font-medium">{{ $t('flights.searching') }}</p>
    </div>

    <div v-else-if="flights.length === 0" class="text-center py-20 bg-white rounded-xl border border-slate-100">
      <div class="h-20 w-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
        <svg class="w-10 h-10 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
      </div>
      <h3 class="text-xl font-bold text-slate-700 mb-2">{{ $t('flights.notFound') }}</h3> 
      <p class="text-slate-500">{{ $t('flights.notFoundDesc') }}</p>
    </div>

    <div v-else class="space-y-4">
      <div v-for="flight in flights" :key="flight._id" class="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between hover:shadow-md transition-shadow">
        <div class="flex items-center gap-8">
          <div>
            <p class="text-2xl font-extrabold text-gray-900">{{ formatTime(flight.departure_time) }}</p>
            <p class="text-sm font-medium text-gray-500">{{ flight.from_city?.city_name }}</p>
          </div>
          <div class="flex flex-col items-center px-4 w-32">
            <span class="text-xs font-semibold text-gray-400 mb-1">{{ flight.flight_number || flight.flight_id }}</span>
            <div class="w-full h-px bg-gray-300 relative">
              <svg class="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-brand-red w-5 h-5 bg-white px-1" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M2.5 19H21.5V21H2.5V19ZM13.886 6.30206L20.603 10.1213L19.6133 11.8364L15.5414 9.53036L11.5303 16.4853L8.06602 14.4853L10.372 8.7698L5.59017 6.05929L3 10.5481L1.26795 9.54809L5.33402 2.50853L6.8778 3.3835L6.6433 5.43323L13.886 6.30206Z"></path>
              </svg>
            </div>
            <span class="text-xs font-semibold text-brand-red mt-1">{{ flight.seats_available }} {{ $t('admin.dashboard.seats') || 'Koltuk' }}</span>
          </div>
          <div>
            <p class="text-2xl font-extrabold text-gray-900">{{ formatTime(flight.arrival_time) }}</p>
            <p class="text-sm font-medium text-gray-500">{{ flight.to_city?.city_name }}</p>
          </div>
        </div>

        <div class="flex items-center gap-6">
          <div class="text-right">
            <p class="text-xs text-brand-red font-semibold mb-1" v-if="passengerCount > 1">{{ passengerCount }} {{ $t('flights.totalPassengers') }}</p>
            <p class="text-xl font-black text-brand-blue">{{ flight.price * passengerCount }} ₺</p>
          </div>
          <button @click="selectFlight(flight)" class="bg-brand-red hover:bg-red-700 text-white font-bold py-2.5 px-6 rounded-lg transition-colors">
            {{ $t('flights.select') }}
          </button>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { computed, ref, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const { $t, $locale } = useNuxtApp()
const route = useRoute()
const router = useRouter()
const isLoading = ref(true)
const flights = ref([])
const cities = ref([])

const tripType = computed(() => route.query.type || 'oneway')
const isRoundTrip = computed(() => tripType.value === 'roundtrip')
const isSelectingReturn = computed(() => isRoundTrip.value && !!route.query.outboundId)

const fromId = computed(() => isSelectingReturn.value ? route.query.to : route.query.from)
const toId = computed(() => isSelectingReturn.value ? route.query.from : route.query.to)
const departureDate = computed(() => isSelectingReturn.value ? route.query.returnDate : route.query.departureDate)
const returnDate = computed(() => route.query.returnDate || '')
const passengerCount = computed(() => parseInt(route.query.passengers) || 1)

const fromLabel = computed(() => {
  const c = cities.value.find(c => c.city_id === fromId.value)
  return c ? c.city_name : (fromId.value || $t('flights.unknown'))
})

const toLabel = computed(() => {
  const c = cities.value.find(c => c.city_id === toId.value)
  return c ? c.city_name : (toId.value || $t('flights.unknown'))
})

const formatDate = (dateString) => {
  if(!dateString) return '';
  try {
    const loc = $locale && $locale.value === 'en' ? 'en-US' : 'tr-TR';
    const dateStr = new Date(dateString).toLocaleDateString(loc, { day: 'numeric', month: 'long', year: 'numeric' })
    return dateStr !== 'Invalid Date' ? dateStr : dateString
  } catch(e) {
    return dateString
  }
}

const formatTime = (dateStr) => {
  if (!dateStr) return '-'
  try {
    const loc = $locale && $locale.value === 'en' ? 'en-US' : 'tr-TR';
    return new Date(dateStr).toLocaleTimeString(loc, { hour: '2-digit', minute: '2-digit' })
  } catch(e) {
    return dateStr
  }
}

const formattedDeparture = computed(() => formatDate(departureDate.value))      
const formattedReturn = computed(() => formatDate(returnDate.value))

// Date Slider Logic
const addDays = (dateStr, days) => {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  d.setDate(d.getDate() + days)
  const localDate = new Date(d.getTime() - d.getTimezoneOffset() * 60000)
  return localDate.toISOString().split('T')[0]
}

const prevDateVal = computed(() => addDays(departureDate.value, -1))
const nextDateVal = computed(() => addDays(departureDate.value, 1))

const todayStr = (() => {
  const d = new Date()
  const localDate = new Date(d.getTime() - d.getTimezoneOffset() * 60000)
  return localDate.toISOString().split('T')[0]
})();

const canGoPrev = computed(() => prevDateVal.value >= todayStr)

const changeDate = (newDate) => {
  if (!newDate || newDate < todayStr) return
  // Update URL manually
  const updatedQuery = { ...route.query }
  if (isSelectingReturn.value) {
    updatedQuery.returnDate = newDate
  } else {
    updatedQuery.departureDate = newDate
  }
  router.push({ query: updatedQuery })
}

watch(() => route.query, () => {
  performSearch()
}, { deep: true })

const selectFlight = (flight) => {
  if (!flight || !flight._id) return

  if (isRoundTrip.value && !isSelectingReturn.value) {
    // Navigate to return flight selection
    router.push({
      query: {
        ...route.query,
        outboundId: flight._id
      }
    })
  } else {
    // Navigate to booking wizard
    router.push({
      path: '/booking',
      query: {
        type: tripType.value,
        outboundId: isSelectingReturn.value ? route.query.outboundId : flight._id,
        returnId: isSelectingReturn.value ? flight._id : undefined,
        passengers: passengerCount.value
      }
    })
  }
}

const performSearch = async () => {
  isLoading.value = true
  try {
    // 1. Fetch all cities to resolve mapping
    const citiesData = await $fetch('http://localhost:5000/api/cities')
    cities.value = citiesData

    // 2. Find ObjectId mapping
    const fromCityObj = citiesData.find(c => c.city_id === fromId.value)
    const toCityObj = citiesData.find(c => c.city_id === toId.value)

    const queryParams = new URLSearchParams()
    if (fromCityObj) queryParams.append('from_city', fromCityObj._id)
    if (toCityObj) queryParams.append('to_city', toCityObj._id)
    if (departureDate.value) queryParams.append('date', departureDate.value)

    // 3. Fetch matched flights
    const flightsData = await $fetch(`http://localhost:5000/api/flights?${queryParams.toString()}`)
    flights.value = flightsData
  } catch (err) {
    console.error("Flight search failed:", err)
  } finally {
    isLoading.value = false
  }
}

onMounted(() => {
  performSearch()
})

useHead({
  title: 'Arama Sonuçları - FlyTicket'
})
</script>
