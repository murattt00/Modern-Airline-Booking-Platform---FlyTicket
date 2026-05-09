<template>
  <div v-if="isOpen" class="fixed inset-0 z-50 flex items-center justify-center p-4">
    <!-- Backdrop -->
    <div class="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity" @click="closeModal"></div>

    <!-- Modal Content -->
    <div class="bg-white rounded-2xl shadow-xl w-full max-w-2xl relative z-10 overflow-hidden flex flex-col max-h-[90vh]">
      
      <!-- Header -->
      <div class="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-slate-50">
        <h3 class="text-xl font-extrabold text-gray-900">
          {{ isEditMode ? $t('admin.modal.editTitle') : $t('admin.modal.addTitle') }}
        </h3>
        <button @click="closeModal" class="text-gray-400 hover:text-red-500 transition-colors">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
        </button>
      </div>

      <!-- Body / Form -->
      <div class="p-6 overflow-y-auto grow">
        <form @submit.prevent="saveFlight" class="space-y-6">
          
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <!-- Route -->
            <div class="relative">
              <label class="block text-sm font-bold text-gray-700 mb-1">{{ $t('admin.modal.from') }}</label>
              <div class="relative">
                <input 
                  type="text" 
                  v-model="searchFromText" 
                  @focus="showFromDropdown = true"
                  @blur="hideFromDropdown"
                  :placeholder="$t('admin.modal.selectCity')"
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-blue focus:border-brand-blue bg-white"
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
            
            <div class="relative">
              <label class="block text-sm font-bold text-gray-700 mb-1">{{ $t('admin.modal.to') }}</label>
              <div class="relative">
                <input 
                  type="text" 
                  v-model="searchToText" 
                  @focus="showToDropdown = true"
                  @blur="hideToDropdown"
                  :placeholder="$t('admin.modal.selectCity')"
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-blue focus:border-brand-blue bg-white"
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

            <!-- Times -->
            <div>
              <label class="block text-sm font-bold text-gray-700 mb-1">{{ $t('admin.modal.departure') }}</label>
              <input v-model="form.departure_time" type="datetime-local" required class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-blue focus:border-brand-blue">
            </div>

            <div>
              <label class="block text-sm font-bold text-gray-700 mb-1">{{ $t('admin.modal.arrival') }}</label>
              <input v-model="form.arrival_time" type="datetime-local" required class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-blue focus:border-brand-blue">
            </div>

            <!-- Details -->
            <div>
              <label class="block text-sm font-bold text-gray-700 mb-1">{{ $t('admin.modal.price') }}</label>
              <div class="relative">
                <input v-model="form.price" type="number" min="0" required class="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-blue focus:border-brand-blue">
                <span class="absolute left-3 top-2 text-gray-500 font-bold">₺</span>
              </div>
            </div>

            <div>
              <label class="block text-sm font-bold text-gray-700 mb-1">{{ $t('admin.modal.capacity') }}</label>
              <input v-model="form.seats_total" type="number" min="60" max="360" step="6" required class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-blue focus:border-brand-blue">
            </div>
          </div>

          <!-- Error Alert -->
          <div v-if="errorMsg" class="bg-red-50 border-l-4 border-red-500 p-4 rounded-md">
            <div class="flex">
              <div class="flex-shrink-0">
                <svg class="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"/></svg>
              </div>
              <div class="ml-3">
                <p class="text-sm text-red-700 font-medium">{{ errorMsg }}</p>
              </div>
            </div>
          </div>

        </form>
      </div>

      <!-- Footer Buttons -->
      <div class="px-6 py-4 border-t border-gray-100 bg-slate-50 flex justify-end gap-3 shrink-0">
        <button @click="closeModal" type="button" class="px-5 py-2.5 text-sm font-bold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-200 transition-colors">
          {{ $t('admin.modal.cancel') }}
        </button>
        <button @click="saveFlight" :disabled="isSaving" class="px-5 py-2.5 text-sm font-bold text-white bg-brand-blue rounded-lg hover:bg-blue-900 focus:outline-none focus:ring-2 focus:ring-brand-blue focus:ring-offset-2 transition-colors flex items-center">
          <svg v-if="isSaving" class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
          {{ isSaving ? $t('admin.modal.saving') : (isEditMode ? $t('admin.modal.save') : $t('admin.modal.addBtn')) }}
        </button>
      </div>
      
    </div>
  </div>
</template>

<script setup>
import { ref, watch, computed } from 'vue'

const { $t } = useNuxtApp()
const props = defineProps({
  isOpen: Boolean,
  flight: Object,
  cities: Array
})

const emit = defineEmits(['close', 'saved'])

const form = ref({
  from_city: '',
  to_city: '',
  departure_time: '',
  arrival_time: '',
  price: 0,
  seats_total: 180
})

const searchFromText = ref('')
const searchToText = ref('')
const showFromDropdown = ref(false)
const showToDropdown = ref(false)

const filteredFromCities = computed(() => {
  if (!searchFromText.value) return props.cities
  const term = searchFromText.value.toLowerCase()
  return props.cities.filter(c => 
    c.city_name.toLowerCase().includes(term) || 
    c.city_id.toLowerCase().includes(term)
  )
})

const filteredToCities = computed(() => {
  if (!searchToText.value) return props.cities
  const term = searchToText.value.toLowerCase()
  return props.cities.filter(c => 
    c.city_name.toLowerCase().includes(term) || 
    c.city_id.toLowerCase().includes(term)
  )
})

const selectFromCity = (city) => {
  form.value.from_city = city._id
  searchFromText.value = `${city.city_name} (${city.city_id})`
  showFromDropdown.value = false
}

const selectToCity = (city) => {
  form.value.to_city = city._id
  searchToText.value = `${city.city_name} (${city.city_id})`
  showToDropdown.value = false
}

const hideFromDropdown = () => {
  // Let the mousedown event from the list trigger first
  setTimeout(() => showFromDropdown.value = false, 150)
}

const hideToDropdown = () => {
  setTimeout(() => showToDropdown.value = false, 150)
}

const isEditMode = computed(() => !!props.flight)
const isSaving = ref(false)
const errorMsg = ref('')

const toLocalDatetimeString = (isoString) => {
  if (!isoString) return ''
  const date = new Date(isoString)
  return new Date(date.getTime() - (date.getTimezoneOffset() * 60000))
    .toISOString()
    .slice(0, 16)
}

watch(() => props.isOpen, (newVal) => {
  errorMsg.value = ''
  if (newVal && props.flight) {
    const _fromCity = props.flight.from_city
    const _toCity = props.flight.to_city

    searchFromText.value = _fromCity?.city_name ? `${_fromCity.city_name} (${_fromCity.city_id})` : ''
    searchToText.value = _toCity?.city_name ? `${_toCity.city_name} (${_toCity.city_id})` : ''

    form.value = {
      from_city: _fromCity?._id || _fromCity,
      to_city: _toCity?._id || _toCity,
      departure_time: toLocalDatetimeString(props.flight.departure_time),
      arrival_time: toLocalDatetimeString(props.flight.arrival_time),
      price: props.flight.price,
      seats_total: props.flight.seats_total
    }
  } else if (newVal) {
    searchFromText.value = ''
    searchToText.value = ''
    form.value = {
      from_city: '',
      to_city: '',
      departure_time: '',
      arrival_time: '',
      price: 0,
      seats_total: 180
    }
  }
})

const closeModal = () => {
  emit('close')
}

const saveFlight = async () => {
  errorMsg.value = ''
  
  if (!form.value.from_city || !form.value.to_city || !form.value.departure_time || !form.value.arrival_time || form.value.price === null || form.value.price === '' || form.value.seats_total === null || form.value.seats_total === '') {
    errorMsg.value = 'Lütfen tüm alanları (Nereden, Nereye, Tarihler, Fiyat, Kapasite) doldurunuz!'
    return
  }

  if (Number(form.value.price) <= 0) {
    errorMsg.value = 'Bilet fiyatı 0₺\'den büyük olmalıdır!'
    return
  }
  
  const seats = Number(form.value.seats_total)
  if (seats < 60 || seats > 360 || seats % 6 !== 0) {
    errorMsg.value = 'Uçuş kapasitesi 60 ile 360 arasında ve 6\'nın tam katı olmalıdır (A-F koltuk düzeni)!'
    return
  }

  if (form.value.from_city === form.value.to_city) {
    errorMsg.value = 'Kalkış ve varış şehirleri aynı olamaz!'
    return
  }
  
  if (new Date(form.value.departure_time) >= new Date(form.value.arrival_time)) {
    errorMsg.value = 'Varış zamanı, kalkış zamanından sonra olmalıdır!'
    return
  }

  isSaving.value = true
  const user = useCookie('user')

  try {
    const url = isEditMode.value 
      ? `http://localhost:5000/api/flights/${props.flight._id}`
      : `http://localhost:5000/api/flights/`
      
    await $fetch(url, {
      method: isEditMode.value ? 'PUT' : 'POST',
      headers: {
        Authorization: `Bearer ${user.value?.token}`
      },
      body: form.value
    })

    emit('saved')
    closeModal()
  } catch (err) {
    errorMsg.value = err.data?.message || 'Uçuş kaydedilirken sistemsel bir hata oluştu.'
  } finally {
    isSaving.value = false
  }
}
</script>
