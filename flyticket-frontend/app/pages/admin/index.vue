<template>
  <div class="py-12 px-4 sm:px-6 lg:px-8">
    <div class="max-w-7xl mx-auto">
      
      <!-- Header -->
      <div class="flex justify-between items-center mb-8">
        <div>
          <h1 class="text-3xl font-extrabold text-gray-900">{{ $t('admin.dashboard.title') }}</h1>
          <p class="text-sm text-gray-500 mt-1">{{ $t('admin.dashboard.subtitle') }}</p>
        </div>
        <button @click="openNewFlightModal" class="bg-brand-red hover:bg-red-700 text-white font-bold py-2 px-6 rounded-lg shadow-md transition-colors flex items-center">
          <svg class="h-5 w-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg>
          {{ $t('admin.dashboard.addFlight') }}
        </button>
      </div>

      <!-- Table Section -->
      <div class="bg-white rounded-xl shadow-md overflow-hidden">
        <div v-if="pending" class="p-8 text-center text-gray-500">{{ $t('admin.dashboard.loading') }}</div>
        <div v-else-if="error" class="p-8 text-center text-red-500">{{ $t('admin.dashboard.error') }} {{ error?.message }}</div>
        <div v-else class="overflow-x-auto">
          <table class="min-w-full divide-y border-b border-gray-200">
            <thead class="bg-slate-800 text-white">
              <tr>
                <th class="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider">{{ $t('admin.dashboard.code') }}</th>
                <th class="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider">{{ $t('admin.dashboard.details') }}</th>
                <th class="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider">{{ $t('admin.dashboard.date') }}</th>
                <th class="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider">{{ $t('admin.dashboard.price') }}</th>
                <th class="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider">{{ $t('admin.dashboard.status') }}</th>
                <th class="px-6 py-4 text-right text-xs font-bold uppercase tracking-wider">{{ $t('admin.dashboard.actions') }}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-100">
              <tr v-for="flight in flights" :key="flight._id" class="hover:bg-slate-50 transition-colors">
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="inline-flex items-center px-3 py-1 rounded border border-gray-200 bg-gray-50 text-sm font-black text-gray-700 tracking-wider">
                    {{ flight.flight_id || flight.flight_number || 'TK-XXXX' }}
                  </div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="flex items-center space-x-4">
                    <div class="flex flex-col text-right w-24">
                      <span class="text-sm font-extrabold text-gray-900 truncate">{{ flight.from_city?.city_name }}</span>
                      <span class="text-xs font-bold text-gray-400">{{ flight.from_city?.city_id }}</span>
                    </div>
                    
                    <div class="flex items-center text-brand-blue">
                      <svg class="w-6 h-6 shrink-0" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path d="M2.5 19H21.5V21H2.5V19ZM13.886 6.30206L20.603 10.1213L19.6133 11.8364L15.5414 9.53036L11.5303 16.4853L8.06602 14.4853L10.372 8.7698L5.59017 6.05929L3 10.5481L1.26795 9.54809L5.33402 2.50853L6.8778 3.3835L6.6433 5.43323L13.886 6.30206Z"></path>
                      </svg>
                    </div>

                    <div class="flex flex-col text-left w-24">
                      <span class="text-sm font-extrabold text-gray-900 truncate">{{ flight.to_city?.city_name }}</span>
                      <span class="text-xs font-bold text-gray-400">{{ flight.to_city?.city_id }}</span>
                    </div>
                  </div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="text-sm text-gray-900">{{ formatDate(flight.departure_time) }}</div>
                  <div class="text-xs text-gray-500">{{ formatTime(flight.departure_time) }} - {{ formatTime(flight.arrival_time) }}</div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="text-sm font-bold text-green-600">{{ flight.price }} ₺</div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span class="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full" :class="getFlightStatus(flight).class">
                    {{ getFlightStatus(flight).text }}
                  </span>
                  <div class="text-xs text-gray-500 mt-1">{{ flight.seats_available }} / {{ flight.seats_total }} {{ $t('admin.dashboard.seats') }}</div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <button @click="openTicketsModal(flight)" class="text-brand-blue hover:text-blue-900 mr-4 font-semibold">{{ $t('admin.dashboard.viewTickets') }}</button>
                  <button @click="openEditFlightModal(flight)" class="text-gray-600 hover:text-gray-900 mr-4 font-semibold">{{ $t('admin.dashboard.edit') }}</button>
                  <button @click="deleteFlight(flight._id)" class="text-red-500 hover:text-red-700 font-semibold" :disabled="isDeleting === flight._id">
                    <span v-if="isDeleting === flight._id">{{ $t('admin.dashboard.deleting') }}</span>
                    <span v-else>{{ $t('admin.dashboard.delete') }}</span>
                  </button>
                </td>
              </tr>
              <tr v-if="flights?.length === 0">
                <td colspan="6" class="px-6 py-12 text-center text-gray-500">{{ $t('admin.dashboard.empty') }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

    </div>

    <!-- Admin Flight Form Modal -->
    <AdminFlightModal 
      :isOpen="isModalOpen" 
      :flight="selectedFlight" 
      :cities="cities"
      @close="isModalOpen = false" 
      @saved="onFlightSaved"
    />

    <!-- Admin Tickets Modal -->
    <AdminTicketsModal
      v-if="isTicketsModalOpen"
      :flight="selectedFlightForTickets"
      @close="isTicketsModalOpen = false"
      @updated="fetchFlights"
    />

  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

definePageMeta({ layout: 'admin' })

const { $t } = useNuxtApp()
const user = useCookie('user')

// Check Admin Protection
if (!user.value || user.value.role !== 'admin') {
  navigateTo('/')
}

// Data Fetching
const flights = ref([])
const cities = ref([])
const pending = ref(true)
const error = ref(null)

const isDeleting = ref(null)

// Modal State
const isModalOpen = ref(false)
const selectedFlight = ref(null)

const isTicketsModalOpen = ref(false)
const selectedFlightForTickets = ref(null)

const openTicketsModal = (flight) => {
  selectedFlightForTickets.value = flight
  isTicketsModalOpen.value = true
}

const fetchFlights = async () => {
  try {
    const data = await $fetch('http://localhost:5000/api/flights')
    flights.value = data
  } catch (err) {
    error.value = err
  }
}

const fetchCities = async () => {
  try {
    const data = await $fetch('http://localhost:5000/api/cities')
    cities.value = data
  } catch (err) {
    console.error('Şehirler yüklenirken hata:', err)
  }
}

const getFlightStatus = (flight) => {
  if (!flight || !flight.departure_time || !flight.arrival_time) return { text: '-', class: 'bg-gray-100 text-gray-800' };
  
  const now = new Date();
  const dep = new Date(flight.departure_time);
  const arr = new Date(flight.arrival_time);

  if (now < dep) {
    return {
      text: $t('admin.dashboard.waiting'),
      class: 'bg-blue-100 text-blue-800'
    };
  } else if (now >= dep && now <= arr) {
    return {
      text: $t('admin.dashboard.inFlight'),
      class: 'bg-green-100 text-green-800'
    };
  } else {
    return {
      text: $t('admin.dashboard.completed'),
      class: 'bg-gray-200 text-gray-800'
    };
  }
}

const loadData = async () => {
  pending.value = true
  await Promise.all([fetchFlights(), fetchCities()])
  pending.value = false
}

onMounted(() => {
  loadData()
})

const openNewFlightModal = () => {
  selectedFlight.value = null
  isModalOpen.value = true
}

const openEditFlightModal = (flight) => {
  selectedFlight.value = flight
  isModalOpen.value = true
}

const onFlightSaved = async () => {
  await fetchFlights()
}

const deleteFlight = async (id) => {
  if (!confirm($t('admin.dashboard.deleteConfirm'))) return

  isDeleting.value = id
  try {
    await $fetch("http://localhost:5000/api/flights/" + id, {
      method: 'DELETE',
      headers: {
        Authorization: "Bearer " + user.value?.token
      }
    })
    await fetchFlights()
  } catch (err) {
    alert(err.data?.message || $t('admin.dashboard.deleteError'))
  } finally {
    isDeleting.value = null
  }
}

// Format Utils
const formatDate = (dateStr) => {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', year: 'numeric' })
}

const formatTime = (dateStr) => {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
}
</script>
