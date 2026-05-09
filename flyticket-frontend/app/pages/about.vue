<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
    <div class="text-center max-w-3xl mx-auto">
      <h1 class="text-4xl font-extrabold text-brand-blue mb-4">{{ $t('pages.aboutTitle') }}</h1>
      <p class="text-lg text-slate-600 mb-8 leading-relaxed">
        {{ $t('pages.aboutDesc') }}
      </p>

      <div class="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 text-left mt-12">
        <h3 class="text-2xl font-bold mb-4 text-slate-800">{{ $t('pages.visionMission') }}</h3>
        <p class="text-slate-600 mb-4 whitespace-pre-wrap">{{ $t('pages.visionText') }}</p>
      </div>
    </div>
  </div>
</template>

<script setup>
const { $t } = useNuxtApp()
useHead({
  title: 'Hakkımızda - FlyTicket'
})
</script>