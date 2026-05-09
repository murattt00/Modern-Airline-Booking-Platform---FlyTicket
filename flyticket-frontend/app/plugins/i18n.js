import { defineNuxtPlugin, useState } from '#imports'
import tr from '~/locales/tr.json'
import en from '~/locales/en.json'

export default defineNuxtPlugin((nuxtApp) => {
  const locale = useState('app_locale', () => 'tr')
  const messages = { tr, en }

  const t = (key) => {
    if (!key) return ''
    const keys = key.split('.')
    let value = messages[locale.value]
    
    for (const k of keys) {
      if (!value || value[k] === undefined) {
        return key // fallback to key itself
      }
      value = value[k]
    }
    return value
  }

  const setLocale = (newLocale) => {
    if (messages[newLocale]) {
      locale.value = newLocale
    }
  }

  // Provide to all Vue components
  return {
    provide: {
      t,
      setLocale,
      locale
    }
  }
})
