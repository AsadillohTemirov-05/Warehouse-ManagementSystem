export default defineNuxtConfig({
  compatibilityDate: '2026-03-08',
  devtools: { enabled: true },
  devServer: {
    port: 5176
  },
  pages: true,

  modules: [
    '@nuxt/ui',
    '@pinia/nuxt',
    '@vueuse/nuxt',
  ],

  css: ['~/assets/css/main.css'],

  runtimeConfig: {
    public: {
      apiBase: 'http://localhost:3000',
    },
  },

  app: {
    head: {
      title: 'WMS — Ombor Boshqaruv Tizimi',
      meta: [
        { name: 'description', content: 'Warehouse Management System' },
      ],
    },
  },

  typescript: {
    strict: true,
  },
})