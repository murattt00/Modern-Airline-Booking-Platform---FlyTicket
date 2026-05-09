<template>
  <div class="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
    <div class="mb-8">
      <h1 class="text-3xl font-extrabold text-brand-blue mb-2">{{ $t('booking.title') }}</h1>
      <p class="text-slate-500">{{ $t('booking.subtitle') }}</p>
    </div>

    <!-- Stepper -->
    <div class="flex items-center justify-between mb-8 relative">
      <div class="absolute left-0 top-1/2 -mt-px w-full h-1 bg-slate-200 z-0"></div>
      
      <div 
        v-for="stepItem in totalSteps" :key="stepItem"
        class="relative flex flex-col items-center z-10"
      >
        <div 
          class="w-10 h-10 rounded-full flex items-center justify-center font-bold transition-colors shadow-sm"
          :class="[
            step > stepItem ? 'bg-brand-blue text-white' : 
            step === stepItem ? 'bg-brand-red text-white ring-4 ring-red-100' : 
            'bg-white text-slate-400 border-2 border-slate-200'
          ]"
        >
          <svg v-if="step > stepItem" class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
          <span v-else>{{ stepItem }}</span>
        </div>
        <span class="mt-2 text-xs font-semibold" :class="step >= stepItem ? 'text-brand-blue' : 'text-slate-400'">
          {{ stepItem === 1 ? $t('booking.steps.passengers') : stepItem === 2 ? (isRoundTrip ? $t('booking.outboundFlight') : $t('booking.steps.seats')) : (stepItem === 3 && isRoundTrip ? $t('booking.returnFlight') : $t('booking.steps.payment')) }}
        </span>
      </div>
    </div>

    <div v-if="isLoading" class="text-center py-20 bg-white rounded-2xl shadow-sm border border-slate-100">
      <svg class="animate-spin h-10 w-10 text-brand-blue mx-auto mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
      <p class="text-slate-500 font-medium">Uçuş bilgileri yükleniyor...</p>
    </div>

    <div v-else-if="!currentFlight" class="text-center py-20 bg-white rounded-2xl shadow-sm border border-slate-100">
      <h3 class="text-xl font-bold text-slate-700 mb-2">Uçuş Bulunamadı</h3>
      <p class="text-slate-500 mb-6">Aradığınız uçuşa ulaşılamadı. Eksik id olabilir.</p>
      <button @click="$router.push('/flights')" class="text-brand-blue hover:text-brand-red font-medium underline">
        Aramaya Dön
      </button>
    </div>

    <div v-else class="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <!-- Main Content -->
      <div class="lg:col-span-2">
        <!-- STEP 1: Passenger Info -->
        <div v-show="step === 1" class="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h2 class="text-xl font-bold text-slate-800 mb-4 border-b pb-4">{{ $t('booking.passengers') }}</h2>
          
          <form @submit.prevent="goToStep(2)" class="space-y-6">
            <div v-for="(p, index) in passengers" :key="index" class="p-4 border rounded-xl bg-slate-50 relative">
              <h3 class="font-bold text-brand-blue mb-3">{{ index + 1 }}. {{ $t('booking.passenger') }}</h3>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('booking.firstName') }} <span class="text-brand-red">*</span></label>
                  <input type="text" v-model="p.name" required class="w-full border-slate-300 rounded-lg shadow-sm py-2 px-3">
                </div>
                <div>
                  <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('booking.lastName') }} <span class="text-brand-red">*</span></label>
                  <input type="text" v-model="p.surname" required class="w-full border-slate-300 rounded-lg shadow-sm py-2 px-3">
                </div>
                <div class="md:col-span-2">
                  <label class="block text-sm font-medium text-slate-700 mb-1">E-posta <span class="text-brand-red">*</span></label>
                  <input type="email" v-model="p.email" required class="w-full border-slate-300 rounded-lg shadow-sm py-2 px-3">
                </div>
              </div>
            </div>
            <div class="pt-4 flex justify-end">
              <button type="submit" class="bg-brand-blue hover:bg-blue-800 text-white font-bold py-3 px-8 rounded-lg flex items-center">
                {{ $t('booking.next') }}
                <svg class="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path></svg>
              </button>
            </div>
          </form>
        </div>

        <!-- SEAT SELECTION ALANLARI -->
        <div v-show="step === 2 || (isRoundTrip && step === 3)" class="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div class="flex items-center justify-between border-b pb-4 mb-4">
            <div>
              <h2 class="text-xl font-bold text-slate-800">{{ step === 2 && isRoundTrip ? $t('booking.outboundFlight') : (step === 3 ? $t('booking.returnFlight') : $t('booking.seatSelection')) }}</h2>
            </div>
            <div class="flex gap-4">
              <div class="flex items-center text-xs text-slate-500"><div class="w-4 h-4 bg-slate-100 rounded border"></div> Mod</div>
              <div class="flex items-center text-xs text-slate-500"><div class="w-4 h-4 bg-brand-blue border-brand-blue rounded"></div> Seçili</div>
              <div class="flex items-center text-xs text-slate-500"><div class="w-4 h-4 bg-red-100 text-red-500 flex items-center justify-center rounded">X</div> Dolu</div>
            </div>
          </div>

          <div class="flex gap-2 mb-6 overflow-x-auto pb-2">
            <button 
              v-for="(p, index) in passengers" :key="'tab'+index" @click="activePassengerIndex = index"
              class="px-4 py-2 rounded-lg font-medium text-sm transition-colors border"
              :class="activePassengerIndex === index ? 'bg-brand-blue text-white' : 'bg-white text-slate-600'"
            >
              {{ index + 1 }}. {{ $t('booking.passenger') }}: {{ p.name || 'İsimsiz' }}
              <span v-if="currentSelectedSeats[index]" class="ml-2 bg-white/20 px-2 rounded">{{ currentSelectedSeats[index] }}</span>
            </button>
          </div>

          <div class="bg-slate-50 py-8 px-4 rounded-xl border border-slate-200 overflow-x-auto relative">
            <div class="flex flex-col items-center min-w-max mx-auto">
              <div class="flex gap-4">
                <!-- Left Side -->
                <div class="flex flex-col gap-2">
                  <div class="flex gap-2 justify-center mb-1">
                    <span v-for="l in ['A','B','C']" :key="l" class="w-10 text-center text-xs font-bold text-slate-400">{{l}}</span>
                  </div>
                  <div v-for="row in totalRows" :key="'L'+row" class="flex gap-2">
                    <button 
                      v-for="letter in ['A','B','C']" :key="row+letter"
                      @click="toggleSeat(row+letter)"
                      :disabled="isSeatBooked(row+letter) || (isSeatSelectedByOther(row+letter) && currentSelectedSeats[activePassengerIndex] !== (row+letter))"
                      class="w-10 h-10 rounded-t-xl rounded-b-sm border flex items-center text-xs font-bold transition-colors shadow-sm justify-center relative"
                      :class="getSeatClass(row+letter)"
                    >
                      <span v-if="!isSeatBooked(row+letter)">{{ row }}{{ letter }}</span><span v-else>X</span>
                    </button>
                  </div>
                </div>
                <!-- Aisle -->
                <div class="w-8 flex flex-col items-center"><div class="absolute inset-y-0 w-px border-l-2 border-dashed border-slate-300"></div></div>
                <!-- Right Side -->
                <div class="flex flex-col gap-2">
                  <div class="flex gap-2 justify-center mb-1">
                    <span v-for="l in ['D','E','F']" :key="l" class="w-10 text-center text-xs font-bold text-slate-400">{{l}}</span>
                  </div>
                  <div v-for="row in totalRows" :key="'R'+row" class="flex gap-2">
                    <button 
                      v-for="letter in ['D','E','F']" :key="row+letter"
                      @click="toggleSeat(row+letter)"
                      :disabled="isSeatBooked(row+letter) || (isSeatSelectedByOther(row+letter) && currentSelectedSeats[activePassengerIndex] !== (row+letter))"
                      class="w-10 h-10 rounded-t-xl rounded-b-sm border flex items-center text-xs font-bold transition-colors shadow-sm justify-center relative"
                      :class="getSeatClass(row+letter)"
                    >
                      <span v-if="!isSeatBooked(row+letter)">{{ row }}{{ letter }}</span><span v-else>X</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="flex flex-col sm:flex-row items-center justify-between mt-6 gap-4 border-t pt-4">
             <button @click="backStep" class="text-slate-500 font-medium hover:text-slate-800 transition py-2 w-full sm:w-auto text-left">{{ $t('booking.back') }}</button>
             <button @click="nextStepFromSeat" class="w-full sm:w-auto bg-brand-blue hover:bg-blue-800 text-white font-bold py-3 px-8 rounded-lg flex items-center justify-center">
               {{ (isRoundTrip && step === 2) ? $t('booking.next') : $t('booking.next') }}
             </button>
          </div>
        </div>

        <!-- STEP 3 / 4: Summary -->
        <div v-show="isRoundTrip ? step === 4 : step === 3" class="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h2 class="text-xl font-bold text-slate-800 mb-6 border-b pb-4">{{ $t('booking.steps.payment') }}</h2>
          
          <div class="space-y-6 mb-8">
            <div v-for="(p, index) in passengers" :key="'sum'+index" class="bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div class="flex justify-between items-start mb-3">
                <h3 class="text-sm font-bold text-slate-400 uppercase">{{ index + 1 }}. {{ $t('booking.passenger') }}</h3>
                <div class="text-sm font-semibold bg-white px-2 py-1 rounded shadow-sm text-right">
                  {{ $t('booking.outboundFlight') }} Koltuk: <span class="text-brand-blue font-bold">{{ selectedSeatsOutbound[index] || '-' }}</span>
                  <div v-if="isRoundTrip">
                  {{ $t('booking.returnFlight') }} Koltuk: <span class="text-brand-blue font-bold">{{ selectedSeatsReturn[index] || '-' }}</span>
                  </div>
                </div>
              </div>
              <p class="font-bold text-slate-800">{{ p.name }} {{ p.surname }} ({{ p.email }})</p>
            </div>
            
            <div class="p-6 border-2 border-slate-200 rounded-xl bg-white">
               <h3 class="font-bold text-slate-700 mb-4 text-lg">{{ $t('booking.paymentDetails') }}</h3>
               <div class="space-y-4">
                 <input v-model="paymentForm.card_number" type="text" :placeholder="$t('booking.cardNumber')" class="w-full px-3 py-2 border rounded-lg focus:ring-brand-blue">
                 <div class="grid grid-cols-2 gap-4">
                   <input v-model="paymentForm.expiry" type="text" :placeholder="$t('booking.expiryDate')" class="px-3 py-2 border rounded-lg focus:ring-brand-blue">
                   <input v-model="paymentForm.cvv" type="text" placeholder="CVV" maxlength="4" class="px-3 py-2 border rounded-lg focus:ring-brand-blue">
                 </div>
               </div>
            </div>
          </div>
          <div class="flex flex-col sm:flex-row items-center justify-between gap-4 border-t pt-4">
             <button @click="backStep" class="text-slate-500 w-full sm:w-auto font-medium py-2 text-left">{{ $t('booking.back') }}</button>
             <button @click="handlePurchase" :disabled="isPurchasing" class="w-full sm:w-auto bg-brand-red text-white font-bold py-3 px-10 rounded-xl disabled:opacity-50">
               {{ isPurchasing ? '...' : $t('booking.confirm') }}
             </button>
          </div>
        </div>
      </div>

      <!-- Sidebar -->
      <div class="lg:col-span-1">
        <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 sticky top-8">
          <h3 class="text-lg font-bold text-brand-blue border-b pb-4 mb-4">Uçuş Özeti</h3>
          <div v-if="outboundFlight" class="space-y-2 mb-4 pb-4 border-b">
            <p class="text-xs font-bold text-slate-400">{{ $t('booking.outboundFlight') }}</p>
            <p class="font-bold">{{ outboundFlight.from_city?.city_name || 'Bilinmiyor' }} → {{ outboundFlight.to_city?.city_name || 'Bilinmiyor' }}</p>
            <p class="text-xs text-slate-500">{{ outboundFlight.departure_time ? new Date(outboundFlight.departure_time).toLocaleString('tr-TR') : '-' }}</p>
          </div>
          <div v-if="isRoundTrip && returnFlight" class="space-y-2 mb-4 pb-4 border-b">
            <p class="text-xs font-bold text-slate-400">{{ $t('booking.returnFlight') }}</p>
            <p class="font-bold">{{ returnFlight.from_city?.city_name || 'Bilinmiyor' }} → {{ returnFlight.to_city?.city_name || 'Bilinmiyor' }}</p>
            <p class="text-xs text-slate-500">{{ returnFlight.departure_time ? new Date(returnFlight.departure_time).toLocaleString() : '-' }}</p>
          </div>
          
          <div class="border-t border-slate-100 pt-4 mb-4 space-y-2">
            <div class="flex justify-between text-sm">
              <span class="text-slate-500">{{ $t('booking.passengers') }}</span>
              <span class="font-semibold text-slate-700">{{ passengerCount }} {{ $t('booking.passenger') }}</span>
            </div>
            
            <div v-show="outFee > 0 || retFee > 0" class="flex justify-between text-sm bg-blue-50 p-2 rounded text-brand-blue transition-all">
              <span>{{ $t('booking.seatSelectionFee') }}</span>
              <span class="font-bold">+{{ outFee + retFee }} ₺</span>
            </div>
          </div>
          
          <div class="flex justify-between items-end border-t-2 border-dashed border-slate-200 pt-4 mt-2">
            <span class="text-slate-700 font-bold">{{ $t('booking.totalAmount') }}</span>
            <span class="text-2xl font-black text-brand-blue">{{ finalPrice }} <span class="text-xl">₺</span></span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const { $t } = useNuxtApp()
const route = useRoute()
const router = useRouter()

const tripType = route.query.type || 'oneway'
const isRoundTrip = tripType === 'roundtrip'
const outboundId = route.query.outboundId || route.query.flightId
const returnId = route.query.returnId

const passengerCount = parseInt(route.query.passengers) || 1
const step = ref(1)
const isLoading = ref(true)
const isPurchasing = ref(false)

const outboundFlight = ref(null)
const returnFlight = ref(null)

const passengers = ref(Array.from({ length: passengerCount }, () => ({ name: '', surname: '', email: '' })))
const selectedSeatsOutbound = ref(Array(passengerCount).fill(null))
const selectedSeatsReturn = ref(Array(passengerCount).fill(null))
const activePassengerIndex = ref(0)

const paymentForm = ref({ card_number: '', expiry: '', cvv: '' })

const totalSteps = computed(() => isRoundTrip ? [1,2,3,4] : [1,2,3])

const currentFlight = computed(() => step.value === 3 && isRoundTrip ? returnFlight.value : outboundFlight.value)
const currentSelectedSeats = computed(() => step.value === 3 && isRoundTrip ? selectedSeatsReturn.value : selectedSeatsOutbound.value)

const totalRows = computed(() => currentFlight.value && currentFlight.value.seats_total ? Math.ceil(currentFlight.value.seats_total / 6) : 10)

const outFee = computed(() => outboundFlight.value ? Math.round(outboundFlight.value.price * 0.05) * selectedSeatsOutbound.value.filter(s=>s).length : 0)
const retFee = computed(() => returnFlight.value ? Math.round(returnFlight.value.price * 0.05) * selectedSeatsReturn.value.filter(s=>s).length : 0)

const finalPrice = computed(() => {
  let base = 0
  if (outboundFlight.value) base += outboundFlight.value.price * passengerCount
  if (isRoundTrip && returnFlight.value) base += returnFlight.value.price * passengerCount
  return base + outFee.value + retFee.value
})

const loadUser = () => {
  const userCookie = useCookie('user')
  if (userCookie.value && typeof userCookie.value === 'object' && passengers.value.length > 0) {
    passengers.value[0].name = userCookie.value.name || ''
    passengers.value[0].surname = userCookie.value.surname || ''
    passengers.value[0].email = userCookie.value.email || ''
  }
}

const loadFlight = async () => {
  isLoading.value = true
  try {
    if (outboundId) {
      const rOut = await fetch('http://localhost:5000/api/flights/' + outboundId)
      if(rOut.ok) outboundFlight.value = await rOut.json()
    }
    if (isRoundTrip && returnId) {
      const rRet = await fetch('http://localhost:5000/api/flights/' + returnId)
      if(rRet.ok) returnFlight.value = await rRet.json()
    }
  } catch (err) {
    console.error(err)
  } finally {
    isLoading.value = false
  }
}

// Seat logic
const isSeatBooked = (s) => currentFlight.value?.booked_seats?.includes(s)
const isSeatSelectedByOther = (s) => {
  const i = currentSelectedSeats.value.indexOf(s)
  return i !== -1 && i !== activePassengerIndex.value
}
const getSeatClass = (s) => {
  if (isSeatBooked(s)) return 'bg-red-50 border-red-200 text-red-300 cursor-not-allowed opacity-60'
  if (currentSelectedSeats.value[activePassengerIndex.value] === s) return 'bg-brand-blue border-brand-blue text-white transform -translate-y-0.5'
  if (isSeatSelectedByOther(s)) return 'bg-blue-100 border-blue-300 text-blue-500 cursor-not-allowed'
  return 'bg-white border-slate-300 text-slate-600 hover:border-brand-blue hover:text-brand-blue'
}
const toggleSeat = (s) => {
  if (isSeatBooked(s) || isSeatSelectedByOther(s)) return
  if (currentSelectedSeats.value[activePassengerIndex.value] === s) {
    currentSelectedSeats.value[activePassengerIndex.value] = null
  } else {
    currentSelectedSeats.value[activePassengerIndex.value] = s
    const nx = currentSelectedSeats.value.findIndex((v, i) => i > activePassengerIndex.value && !v)
    if (nx !== -1) activePassengerIndex.value = nx
  }
}

const goToStep = (s) => {
  if((s === 3 && !isRoundTrip) || s === 4) {
    // Validasyon
    if (passengers.value.some(p => !p.name || !p.surname || !p.email)) {
      return alert('Yolcu bilgilerini doldurun!')
    }
  }
  activePassengerIndex.value = 0
  step.value = s
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const nextStepFromSeat = () => {
  if (isRoundTrip && step.value === 2) goToStep(3)
  else if (isRoundTrip && step.value === 3) goToStep(4)
  else goToStep(3)
}

const backStep = () => {
  if (step.value > 1) {
    step.value--
    activePassengerIndex.value = 0
  }
}

const handlePurchase = async () => {
  if (passengers.value.some(p => !p.name || !p.surname || !p.email)) {
    return alert('Yolcu bilgilerini doldurun!')
  }
  
  if (!outboundFlight.value || (isRoundTrip && !returnFlight.value)) {
      return alert('Eksik uçuş seçimi!')
  }

  isPurchasing.value = true
  try {
    const payload = {
      passengers: passengers.value,
      payment_info: {
        card_number: paymentForm.value.card_number ? paymentForm.value.card_number.replace(/\\s/g, '') : '',
        cvv: paymentForm.value.cvv ? paymentForm.value.cvv : ''
      }
    }
    const endp = isRoundTrip ? '/api/tickets/roundtrip' : '/api/tickets/group'
    
    if (isRoundTrip) {
      payload.outbound = { flight_id: outboundId, seats: selectedSeatsOutbound.value }
      payload.return = { flight_id: returnId, seats: selectedSeatsReturn.value }
    } else {
      payload.flight_id = outboundId
      payload.seats = selectedSeatsOutbound.value
    }
    
    const resp = await fetch('http://localhost:5000' + endp, {
      method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(payload)
    })
    const resJ = await resp.json()
    if (!resp.ok) return alert('Hata: ' + (resJ.message || 'Bilinmeyen hata'))
    
    let redirectPnr = resJ.pnr || (resJ.length > 0 ? resJ[0].pnr : resJ.pnr);
    if (!redirectPnr) redirectPnr = resJ.tickets[0].pnr;
    
    alert('✅ Bilet başarıyla alındı! PNR: ' + redirectPnr)
    router.push('/pnr?pnr=' + redirectPnr + '&surname=' + passengers.value[0].surname)
  } catch (err) {
    alert('Ödeme işlemi sırasında hata oluştu.')
    console.error(err)
  } finally {
    isPurchasing.value = false
  }
}

onMounted(() => { loadUser(); loadFlight() })
</script>