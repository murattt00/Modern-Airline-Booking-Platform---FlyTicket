<template>
  <div class="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
    <div class="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">

      <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true" @click="$emit('close')"></div>

      <span class="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

      <div class="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-4xl sm:w-full">
        <div class="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
          <div class="sm:flex sm:items-start">
            <div class="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
              <h3 class="text-lg leading-6 font-medium text-gray-900" id="modal-title">
                {{ flight.from_city?.city_name }} - {{ flight.to_city?.city_name }} {{ $t('admin.ticketsModal.title') }}
              </h3>
              <p class="text-sm text-gray-500 mb-4">{{ flight.flight_id }} | {{ new Date(flight.departure_time).toLocaleDateString() }}</p>
              
              <div class="mt-4" v-if="loading">
                <p class="text-center text-gray-500">{{ $t('admin.ticketsModal.loading') }}</p>
              </div>
              <div class="mt-4 overflow-x-auto" v-else-if="tickets.length > 0">
                <table class="min-w-full divide-y divide-gray-200">
                  <thead class="bg-gray-50">
                    <tr>
                      <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{{ $t('admin.ticketsModal.pnr') }}</th>
                      <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{{ $t('admin.ticketsModal.passenger') }}</th>
                      <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{{ $t('admin.ticketsModal.email') }}</th>
                      <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{{ $t('admin.ticketsModal.seat') }}</th>
                      <th class="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{{ $t('admin.dashboard.actions') }}</th>
                    </tr>
                  </thead>
                  <tbody class="bg-white divide-y divide-gray-200">
                    <tr v-for="ticket in tickets" :key="ticket._id">
                      <td class="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">{{ ticket.pnr }}</td>
                      
                      <!-- Editable Passenger Name/Surname -->
                      <td class="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                        <div v-if="editId === ticket._id" class="flex space-x-2">
                          <input type="text" v-model="editForm.passenger_name" class="border border-gray-300 rounded px-2 py-1 w-24 text-sm" />
                          <input type="text" v-model="editForm.passenger_surname" class="border border-gray-300 rounded px-2 py-1 w-24 text-sm" />
                        </div>
                        <span v-else>{{ ticket.passenger_name }} {{ ticket.passenger_surname }}</span>
                      </td>

                      <!-- Editable Email -->
                      <td class="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                        <input v-if="editId === ticket._id" type="email" v-model="editForm.passenger_email" class="border border-gray-300 rounded px-2 py-1 w-full text-sm" />
                        <span v-else>{{ ticket.passenger_email }}</span>
                      </td>

                      <!-- Editable Seat -->
                      <td class="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                        <input v-if="editId === ticket._id" type="text" v-model="editForm.seat_number" class="border border-gray-300 rounded px-2 py-1 w-16 text-sm" />
                        <span v-else class="font-bold">{{ ticket.seat_number || '-' }}</span>
                      </td>

                      <td class="px-4 py-3 whitespace-nowrap text-right text-sm font-medium">
                        <div v-if="editId === ticket._id">
                          <button @click="saveEdit(ticket._id)" class="text-green-600 hover:text-green-900 mr-3">{{ $t('admin.ticketsModal.save') }}</button>
                          <button @click="cancelEdit()" class="text-gray-500 hover:text-gray-700">{{ $t('admin.ticketsModal.cancel') }}</button>
                        </div>
                        <div v-else>
                          <button @click="startEdit(ticket)" class="text-brand-blue hover:text-blue-900 mr-3">{{ $t('admin.dashboard.edit') }}</button>
                          <button @click="deleteTicket(ticket._id)" class="text-red-500 hover:text-red-700">{{ $t('admin.dashboard.delete') }}</button>
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div v-else class="mt-8 text-center text-gray-500">
                 {{ $t('admin.ticketsModal.empty') }}
              </div>
            </div>
          </div>
        </div>
        <div class="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
          <button type="button" class="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-blue sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm" @click="$emit('close')">
            {{ $t('admin.ticketsModal.close') }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const props = defineProps({
  flight: {
    type: Object,
    required: true
  }
})
const emit = defineEmits(['close', 'updated'])

const { $t } = useNuxtApp()
const user = useCookie('user')

const tickets = ref([])
const loading = ref(true)

const editId = ref(null)
const editForm = ref({
  passenger_name: '',
  passenger_surname: '',
  passenger_email: '',
  seat_number: ''
})

const fetchTickets = async () => {
  try {
    loading.value = true
    const data = await $fetch(`http://localhost:5000/api/tickets/all?flight_id=${props.flight._id}`, {
      headers: {
        Authorization: "Bearer " + user.value?.token
      }
    })
    tickets.value = data
  } catch (err) {
    alert("Biletler yüklenirken hata oluştu.")
  } finally {
    loading.value = false
  }
}

const startEdit = (ticket) => {
  editId.value = ticket._id
  editForm.value = {
    passenger_name: ticket.passenger_name,
    passenger_surname: ticket.passenger_surname,
    passenger_email: ticket.passenger_email,
    seat_number: ticket.seat_number
  }
}

const cancelEdit = () => {
  editId.value = null
}

const saveEdit = async (id) => {
  try {
    await $fetch(`http://localhost:5000/api/tickets/${id}`, {
      method: 'PUT',
      headers: {
        Authorization: "Bearer " + user.value?.token
      },
      body: editForm.value
    })
    editId.value = null
    await fetchTickets()
    emit('updated') // Tell dashboard to refresh flight seats info
  } catch (err) {
    alert(err.data?.message || 'Bilet güncellenirken hata oluştu.')
  }
}

const deleteTicket = async (id) => {
  if (!confirm($t('admin.ticketsModal.deleteConfirm'))) return;

  try {
    await $fetch(`http://localhost:5000/api/tickets/${id}`, {
      method: 'DELETE',
      headers: {
        Authorization: "Bearer " + user.value?.token
      }
    })
    await fetchTickets()
    emit('updated') // Tell dashboard to refresh flight seats info
  } catch (err) {
    alert(err.data?.message || 'Bilet silinirken hata oluştu.')
  }
}

onMounted(() => {
  fetchTickets()
})
</script>