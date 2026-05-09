<template>
  <div class="relative" ref="dropdownRef">
    <button @click.stop="isOpen = !isOpen" class="flex items-center text-sm font-bold text-gray-200 hover:text-white transition-colors duration-200 group py-2">
      <svg class="h-5 w-5 mr-2 text-gray-300 group-hover:text-white transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
      </svg>
      <span class="mr-1">{{ activeLang.flag }}</span> <span class="uppercase">{{ activeLang.code }}</span>
    </button>

    <transition
      enter-active-class="transition ease-out duration-100"
      enter-from-class="transform opacity-0 scale-95"
      enter-to-class="transform opacity-100 scale-100"
      leave-active-class="transition ease-in duration-75"
      leave-from-class="transform opacity-100 scale-100"
      leave-to-class="transform opacity-0 scale-95"
    >
      <div v-if="isOpen" class="absolute right-0 mt-1 w-44 bg-white rounded-xl shadow-xl py-2 border border-slate-100 z-50">
        <div class="px-4 py-2 text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
          Dil Seçin
        </div>
        <button 
          v-for="option in options" 
          :key="option.code"
          @click.stop="selectOption(option)"
          class="w-full text-left px-4 py-2.5 text-sm transition-colors flex items-center justify-between"
          :class="activeLang.code === option.code ? 'bg-blue-50 text-brand-blue font-bold' : 'text-slate-700 hover:bg-slate-50 hover:text-brand-blue font-medium'"
        >
          <span class="flex items-center text-base"><span class="mr-2 text-lg">{{ option.flag }}</span> {{ option.label }}</span>
        </button>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed } from 'vue'

const { $locale, $setLocale } = useNuxtApp()

const isOpen = ref(false)
const dropdownRef = ref(null)

const options = [
  { label: 'Türkçe', code: 'tr', flag: '🇹🇷' },
  { label: 'English', code: 'en', flag: '🇬🇧' }
]

const activeLang = computed(() => {
  return options.find(opts => opts.code === $locale.value) || options[0]
})

const selectOption = (option) => {
  $setLocale(option.code)
  isOpen.value = false
}

const handleClickOutside = (event) => {
  if (dropdownRef.value && !dropdownRef.value.contains(event.target)) {
    isOpen.value = false
  }
}

onMounted(() => document.addEventListener('click', handleClickOutside))
onUnmounted(() => document.removeEventListener('click', handleClickOutside))
</script>
