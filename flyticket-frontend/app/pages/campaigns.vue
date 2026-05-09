<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
    <div class="text-center">
      <h1 class="text-4xl font-extrabold text-brand-blue mb-4">{{ $t('pages.campaignsTitle') }}</h1> 
      <p class="text-lg text-slate-600 mb-8">{{ $t('pages.campaignsDesc') }}</p>

      <div class="grid md:grid-cols-3 gap-8 mt-12">
        <!-- Placeholder Campaign Card -->
        <div class="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-md transition">
          <div class="h-48 bg-slate-200"></div>
          <div class="p-6 text-left">
            <span class="text-xs font-bold tracking-wider text-brand-red uppercase">{{ $t('pages.domestic') }}</span>
            <h3 class="text-xl font-bold mt-2 mb-2 text-slate-800">{{ $t('pages.summerEarly') }}</h3>
            <p class="text-slate-500 text-sm">{{ $t('pages.summerEarlyDesc') }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
const { $t } = useNuxtApp()
useHead({
  title: 'Kampanyalar - FlyTicket'
})
</script>