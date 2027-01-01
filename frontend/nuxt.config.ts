import nodeProcess from 'node:process'

export default defineNuxtConfig({
  compatibilityDate: '2026-12-29',

  // Alias kompatibilitas untuk URL lama/hasil desain yang masih mungkin dibuka.
  // Route canonical tetap berada di bawah /admin dan /portal.
  routeRules: {
    '/dashboard': { redirect: '/admin/dashboard' },
    '/login': { redirect: '/portal/login' }
  },

  modules: ['@bootstrap-vue-next/nuxt'],

  css: [
    'bootstrap/dist/css/bootstrap.min.css',
    '~/assets/css/main.css'
  ],

  runtimeConfig: {
    public: {
      apiBase:
        nodeProcess.env.NUXT_PUBLIC_API_BASE ??
        '/api'
    }
  }
})
