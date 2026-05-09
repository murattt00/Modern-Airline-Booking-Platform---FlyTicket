<template>
  <div>
    <div class="relative overflow-hidden min-h-[650px] flex items-center justify-center">
      <!-- Hero Background Image (Real Image & Dark Overlay) -->
      <div class="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1436491865332-7a61a109cc05?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2074&q=80"
          alt="Uçak Seyahat Arkaplan"
          class="w-full h-full object-cover"
        />
        <!-- Dark Overlay -->
        <div class="absolute inset-0 bg-black/60"></div>
      </div>

      <div class="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 mt-4">
        <div class="text-center mb-12">
          <h1 class="text-4xl tracking-tight font-extrabold text-white sm:text-5xl md:text-6xl mb-6 drop-shadow-lg">
            <span class="block xl:inline">{{ $t('home.heroTitle1') }}</span>
            <span class="block text-brand-redLight xl:inline"> {{ $t('home.heroTitle2') }}</span>
          </h1>
          <p class="mt-3 max-w-md mx-auto text-base text-gray-200 sm:text-lg md:mt-5 md:text-xl md:max-w-3xl font-light drop-shadow-md">
            {{ $t('home.heroSubtitle1') }} {{ $t('home.heroSubtitle2') }} <span class="font-semibold text-white">{{ $t('home.heroSubtitle3') }}</span>
          </p>
        </div>

        <!-- Ticket Search Widget -->
        <div class="bg-white rounded-2xl shadow-2xl p-6 md:p-8 max-w-5xl mx-auto border-t-[6px] border-brand-red relative z-10 transition-all hover:shadow-brand-blue/40 duration-500">

          <!-- Toggle Trip Type -->
          <div class="flex items-center space-x-6 border-b border-gray-200 pb-4 mb-6">
            <label class="inline-flex items-center cursor-pointer">
              <input type="radio" class="form-radio text-brand-red focus:ring-brand-redLight w-5 h-5" v-model="tripType" value="oneway">
              <span class="ml-2 text-gray-700 font-semibold">{{ $t('home.oneway') }}</span>    
            </label>
            <label class="inline-flex items-center cursor-pointer">
              <input type="radio" class="form-radio text-brand-red focus:ring-brand-redLight w-5 h-5" v-model="tripType" value="roundtrip">
              <span class="ml-2 text-gray-700 font-semibold">{{ $t('home.roundtrip') }}</span>
            </label>
          </div>

          <!-- Search Form Layout -->
          <form class="grid grid-cols-1 md:grid-cols-12 gap-5" @submit.prevent="handleSearch">
            <!-- From and To Wrapped Together for Swap Button -->
            <div class="relative md:col-span-6 grid grid-cols-1 md:grid-cols-2 gap-5">
              <!-- From Dropdown -->
              <div class="relative">
                <label class="block text-sm font-medium text-gray-500 mb-1">{{ $t('home.from') }}</label>
                <div class="mt-1 relative rounded-md shadow-sm">
                  <input 
                    type="text" 
                    v-model="searchFromText" 
                    @focus="showFromDropdown = true"
                    @blur="hideFromDropdown"
                    :placeholder="$t('home.selectCity')"
                    required
                    class="focus:ring-brand-blue focus:border-brand-blue block w-full sm:text-sm border border-gray-300 rounded-md py-3 px-3 bg-gray-50 text-gray-900"
                  >
                  <div v-if="showFromDropdown" class="absolute z-20 w-full mt-1 max-h-48 overflow-y-auto bg-white border border-gray-200 rounded-lg shadow-lg">
                    <ul class="py-1">
                      <li v-if="filteredFromCities.length === 0" class="px-4 py-2 text-gray-500 text-sm">Sonuç bulunamadı</li>
                      <li v-for="city in filteredFromCities" :key="city._id" @mousedown.prevent="selectFromCity(city)" class="px-4 py-2 hover:bg-brand-blue hover:text-white cursor-pointer text-sm">
                        {{ city.city_name }} ({{ city.city_id }})
                      </li>
                    </ul>
                  </div>
                </div>
              </div>

              <!-- Swap Button (Absolute Centered) -->
              <button 
                type="button" 
                @click="swapCities"
                class="absolute left-1/2 top-1/2 transform -translate-x-1/2 translate-y-1/2 md:translate-y-2 z-10 bg-white border border-gray-200 rounded-full p-2 shadow-md hover:shadow-lg text-brand-blue hover:text-brand-red transition-all duration-300 hover:rotate-180 focus:outline-none hidden md:block"
                title="Yönleri Değiştir"
              >
                <svg class="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"></path>
                </svg>
              </button>
              
              <!-- Swap Button for Mobile -->
              <button 
                type="button" 
                @click="swapCities"
                class="absolute right-4 top-[48%] transform -translate-y-1/2 z-10 bg-white border border-gray-200 rounded-full p-2 shadow-md hover:shadow-lg text-brand-blue hover:text-brand-red transition-all duration-300 hover:rotate-180 focus:outline-none md:hidden"
                title="Yönleri Değiştir"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4"></path>
                </svg>
              </button>

              <!-- To Dropdown -->
              <div class="relative">
                <label class="block text-sm font-medium text-gray-500 mb-1">{{ $t('home.to') }}</label>
                <div class="mt-1 relative rounded-md shadow-sm">
                  <input 
                    type="text" 
                    v-model="searchToText" 
                    @focus="showToDropdown = true"
                    @blur="hideToDropdown"
                    :placeholder="$t('home.selectCity')"
                    required
                    class="focus:ring-brand-red focus:border-brand-red block w-full sm:text-sm border border-gray-300 rounded-md py-3 px-3 bg-gray-50 text-gray-900"
                  >
                  <div v-if="showToDropdown" class="absolute z-20 w-full mt-1 max-h-48 overflow-y-auto bg-white border border-gray-200 rounded-lg shadow-lg">
                    <ul class="py-1">
                      <li v-if="filteredToCities.length === 0" class="px-4 py-2 text-gray-500 text-sm">Sonuç bulunamadı</li>
                      <li v-for="city in filteredToCities" :key="city._id" @mousedown.prevent="selectToCity(city)" class="px-4 py-2 hover:bg-brand-blue hover:text-white cursor-pointer text-sm">
                        {{ city.city_name }} ({{ city.city_id }})
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            <!-- Departure Date -->
            <div class="relative" :class="tripType === 'roundtrip' ? 'md:col-span-2' : 'md:col-span-2'">
              <label class="block text-sm font-medium text-gray-500 mb-1">{{ $t('home.departureDate') }}</label>
              <input type="date" v-model="form.departureDate" :min="today" required class="focus:ring-brand-blue focus:border-brand-blue block w-full sm:text-sm border border-gray-300 rounded-md py-3 px-3 bg-gray-50 text-gray-900">
            </div>

            <!-- Return Date (Only visible if roundtrip) -->
            <div v-if="tripType === 'roundtrip'" class="relative md:col-span-2 transition-all duration-300">
              <label class="block text-sm font-medium text-gray-500 mb-1">{{ $t('home.returnDate') }}</label>
              <input type="date" v-model="form.returnDate" :min="form.departureDate || today" :required="tripType === 'roundtrip'" class="focus:ring-brand-blue focus:border-brand-blue block w-full sm:text-sm border border-gray-300 rounded-md py-3 px-3 bg-gray-50 text-gray-900">
            </div>

            <!-- Passengers -->
            <div class="relative md:col-span-2">
              <label class="block text-sm font-medium text-gray-500 mb-1">Yolcu</label>
              <select v-model="form.passengers" required class="focus:ring-brand-blue focus:border-brand-blue block w-full sm:text-sm border border-gray-300 rounded-md py-3 px-3 bg-gray-50 text-gray-900">
                <option v-for="n in 9" :key="n" :value="n">{{ n }} Kişi</option>
              </select>
            </div>

            <!-- Button -->
            <div class="flex items-end mt-1" :class="tripType === 'roundtrip' ? 'md:col-span-12 md:justify-end' : 'md:col-span-2'">
              <button type="submit" :class="tripType === 'roundtrip' ? 'w-full md:w-1/4' : 'w-full'" class="flex justify-center py-3 px-4 border border-transparent rounded-md shadow-lg text-lg font-bold text-white bg-brand-red hover:bg-brand-redLight focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-red transition-all duration-200 transform hover:-translate-y-1">
                {{ $t('home.searchFlight') }}
              </button>
            </div>
          </form>
        </div>

      </div>
    </div>

    <!-- Featured Content -->
    <div class="bg-slate-50 py-16">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center mb-12">
          <h2 class="text-3xl font-extrabold text-brand-blue sm:text-4xl">{{ $t('home.whyUs') }}</h2>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div class="bg-white p-8 rounded-xl shadow-sm border border-gray-100 hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
            <div class="w-12 h-12 bg-blue-100 text-brand-blue rounded-full flex items-center justify-center mb-4">
               <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
            </div>
            <h3 class="text-xl font-bold text-gray-900 mb-2">{{ $t('home.fastSearch') }}</h3>
            <p class="text-gray-600">{{ $t('home.fastSearchDesc') }}</p>
          </div>
          <div class="bg-white p-8 rounded-xl shadow-sm border border-gray-100 hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
            <div class="w-12 h-12 bg-red-100 text-brand-red rounded-full flex items-center justify-center mb-4">
              <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"></path></svg>
            </div>
            <h3 class="text-xl font-bold text-gray-900 mb-2">{{ $t('home.securePayment') }}</h3>
            <p class="text-gray-600">{{ $t('home.securePaymentDesc') }}</p>
          </div>
          <div class="bg-white p-8 rounded-xl shadow-sm border border-gray-100 hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
            <div class="w-12 h-12 bg-blue-100 text-brand-blue rounded-full flex items-center justify-center mb-4">
               <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
            </div>
            <h3 class="text-xl font-bold text-gray-900 mb-2">{{ $t('home.eTicket') }}</h3>
            <p class="text-gray-600">{{ $t('home.eTicketDesc') }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, watch } from 'vue'

const { $t } = useNuxtApp()

// API URL (You may need to change 5000 if your backend runs on another port, normally node index.js runs on 5000 if set that way)
const BACKEND_URL = 'http://localhost:5000'

const tripType = ref('oneway')
const cities = ref([])

const form = ref({
  from: '',
  to: '',
  departureDate: '',
  returnDate: '',
  passengers: 1
})

const searchFromText = ref('')
const searchToText = ref('')
const showFromDropdown = ref(false)
const showToDropdown = ref(false)

const filteredFromCities = computed(() => {
  if (!searchFromText.value) return cities.value
  const term = searchFromText.value.toLowerCase()
  return cities.value.filter(c => 
    c.city_name.toLowerCase().includes(term) || 
    c.city_id.toLowerCase().includes(term)
  )
})

const filteredToCities = computed(() => {
  if (!searchToText.value) return cities.value
  const term = searchToText.value.toLowerCase()
  return cities.value.filter(c => 
    c.city_name.toLowerCase().includes(term) || 
    c.city_id.toLowerCase().includes(term)
  )
})

const selectFromCity = (city) => {
  form.value.from = city.city_id
  searchFromText.value = `${city.city_name} (${city.city_id})`
  showFromDropdown.value = false
}

const selectToCity = (city) => {
  form.value.to = city.city_id
  searchToText.value = `${city.city_name} (${city.city_id})`
  showToDropdown.value = false
}

const swapCities = () => {
  const tempForm = form.value.from
  form.value.from = form.value.to
  form.value.to = tempForm

  const tempSearch = searchFromText.value
  searchFromText.value = searchToText.value
  searchToText.value = tempSearch
}

const hideFromDropdown = () => {
  setTimeout(() => showFromDropdown.value = false, 150)
}

const hideToDropdown = () => {
  setTimeout(() => showToDropdown.value = false, 150)
}

// Set min date to today formatted as YYYY-MM-DD
const today = computed(() => {
  const d = new Date()
  // Account for timezone offset to get correct local date string
  const localDate = new Date(d.getTime() - d.getTimezoneOffset() * 60000)       
  return localDate.toISOString().split('T')[0]
})

// Watch departure date to prevent logic errors with return date
watch(() => form.value.departureDate, (newDepartureDate) => {
  // If the user picked a return date before the new departure date, clear it   
  if (form.value.returnDate && newDepartureDate > form.value.returnDate) {      
    form.value.returnDate = newDepartureDate
  }
})

// Reset return date instantly if user switches back to 'oneway'
watch(tripType, (newType) => {
  if (newType === 'oneway') {
    form.value.returnDate = ''
  }
})

// Fetch cities from backend and populate the dropdown
const fetchCities = async () => {
  try {
    const response = await fetch(`${BACKEND_URL}/api/cities`)
    if (!response.ok) throw new Error('Data could not be fetched')

    // In our backend cityController logic the response usually directly returns the array or wrapped in an object.
    const data = await response.json()
    cities.value = data
  } catch (error) {
    console.error('Error fetching cities:', error)
  }
}

onMounted(() => {
  fetchCities()
})

const router = useRouter()

const handleSearch = () => {
  if (form.value.from === form.value.to) {
    alert($t('home.sameCityError'))
    return
  }

  router.push({
    path: '/flights',
    query: {
      type: tripType.value,
      from: form.value.from,
      to: form.value.to,
      departureDate: form.value.departureDate,
      returnDate: tripType.value === 'roundtrip' ? form.value.returnDate : undefined,
      passengers: form.value.passengers
    }
  })
}
</script>