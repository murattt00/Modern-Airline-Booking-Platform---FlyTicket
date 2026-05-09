<template>
  <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
    <div class="text-center">
      <h1 class="text-4xl font-extrabold text-brand-blue mb-4">{{ $t('pages.helpTitle') }}</h1>
      <p class="text-lg text-slate-600 mb-12">{{ $t('pages.helpDesc') }}</p>
    </div>

    <div class="space-y-6 text-left">
      <!-- FAQ items -->
      <div class="bg-white border text-left border-slate-200 rounded-xl p-6 shadow-sm">
        <h3 class="text-lg font-bold text-slate-800 mb-2">{{ $t('pages.faq1Title') }}</h3>
        <p class="text-slate-600">{{ $t('pages.faq1Desc') }}</p>
      </div>

      <div class="bg-white border text-left border-slate-200 rounded-xl p-6 shadow-sm">
        <h3 class="text-lg font-bold text-slate-800 mb-2">{{ $t('pages.faq2Title') }}</h3>
        <p class="text-slate-600">{{ $t('pages.faq2Desc') }}</p>
      </div>

      <div class="bg-white border text-left border-slate-200 rounded-xl p-6 shadow-sm">
        <h3 class="text-lg font-bold text-slate-800 mb-2">{{ $t('pages.faq3Title') }}</h3>
        <p class="text-slate-600">{{ $t('pages.faq3Desc') }}</p>
      </div>
    </div>
  </div>
</template>

<script setup>
const { $t } = useNuxtApp()
useHead({
  title: 'Sıkça Sorulan Sorular / Yardım - FlyTicket'
})
</script>