<template>
  <div class="min-h-screen flex">

    <!-- Chap — branding -->
    <div class="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-blue-950 via-blue-800 to-blue-600 flex-col justify-between p-12 relative overflow-hidden">
      <div class="absolute inset-0 opacity-10">
        <div class="absolute -top-20 -left-20 w-96 h-96 bg-white rounded-full" />
        <div class="absolute -bottom-20 -right-20 w-80 h-80 bg-white rounded-full" />
      </div>
      <div class="relative z-10">
        <div class="flex items-center gap-3 mb-16">
          <div class="w-10 h-10 bg-white rounded-xl flex items-center justify-center">
            <UIcon name="i-heroicons-building-storefront" class="w-6 h-6 text-blue-700" />
          </div>
          <span class="text-white font-bold text-xl">WMS</span>
        </div>
        <h1 class="text-4xl font-bold text-white leading-tight mb-4">
          Omboringizni<br />
          <span class="text-blue-200">aqlli boshqaring</span>
        </h1>
        <p class="text-blue-200 text-lg max-w-sm">
          Real vaqtda inventar kuzatuvi, kirim-chiqim tarixi va ko'p omborli boshqaruv tizimi.
        </p>
      </div>
      <div class="relative z-10 grid grid-cols-3 gap-4">
        <div v-for="stat in stats" :key="stat.label" class="bg-white/10 rounded-2xl p-4 border border-white/20">
          <div class="text-2xl font-bold text-white">{{ stat.value }}</div>
          <div class="text-blue-200 text-sm mt-1">{{ stat.label }}</div>
        </div>
      </div>
    </div>

    <!-- O'ng — forma -->
    <div class="w-full lg:w-1/2 flex items-center justify-center p-6 bg-slate-50">
      <div class="w-full max-w-md">

        <div class="lg:hidden flex items-center gap-3 mb-8">
          <div class="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
            <UIcon name="i-heroicons-building-storefront" class="w-6 h-6 text-white" />
          </div>
          <span class="font-bold text-xl text-slate-800">WMS</span>
        </div>

        <div class="mb-8">
          <h2 class="text-3xl font-bold text-slate-800 mb-1">Xush kelibsiz!</h2>
          <p class="text-slate-500">Hisobingizga kiring</p>
        </div>

        <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 space-y-5">

          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1.5">Email</label>
            <UInput
              v-model="form.email"
              type="email"
              placeholder="admin@test.com"
              size="lg"
              icon="i-heroicons-envelope"
              :disabled="loading"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1.5">Parol</label>
            <UInput
              v-model="form.password"
              :type="showPass ? 'text' : 'password'"
              placeholder="••••••••"
              size="lg"
              icon="i-heroicons-lock-closed"
              :disabled="loading"
            />
            <button type="button" class="text-xs text-slate-400 mt-1 hover:text-slate-600" @click="showPass = !showPass">
              {{ showPass ? 'Yashirish' : 'Ko\'rish' }}
            </button>
          </div>

          <!-- Demo hint -->
          <div class="bg-blue-50 border border-blue-200 rounded-xl px-4 py-3 text-sm text-blue-700">
            Demo: <strong>admin@test.com</strong> / <strong>admin123</strong>
          </div>

          <div v-if="error" class="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
            {{ error }}
          </div>

          <button
            type="button"
            :disabled="!form.email || !form.password || loading"
            class="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition-colors flex items-center justify-center gap-2"
            @click="handleLogin"
          >
            <svg v-if="loading" class="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            {{ loading ? 'Kirish...' : 'Kirish' }}
          </button>

        </div>

        <p class="text-center text-slate-400 text-sm mt-6">
          © {{ new Date().getFullYear() }} WMS
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useAuthStore } from '~/stores/auth'
import type { User } from '~/types'

definePageMeta({ layout: false, middleware: 'guest' })

const authStore = useAuthStore()
const router = useRouter()
const config = useRuntimeConfig()

const form = reactive({ email: '', password: '' })
const loading = ref(false)
const showPass = ref(false)
const error = ref('')

const stats = [
  { value: '10K+', label: 'Mahsulotlar' },
  { value: '50+', label: 'Omborlar' },
  { value: '99.9%', label: 'Ishonchlilik' },
]

// Static demo foydalanuvchi
const DEMO_USER: User = {
  id: '1',
  fullName: 'Admin User',
  email: 'admin@test.com',
  role: 'admin',
  isActive: true,
  createdAt: new Date().toISOString(),
}

async function handleLogin() {
  if (!form.email || !form.password) return
  loading.value = true
  error.value = ''

  await new Promise(r => setTimeout(r, 600)) // loading effekti

  try {
    // Backend bor bo'lsa real API
    const res = await $fetch<any>(`${config.public.apiBase}/api/v1/auth/login`, {
      method: 'POST',
      body: { email: form.email, password: form.password },
    })
    authStore.setAuth(res.data.user, res.data.accessToken)
    await router.push('/dashboard')
  } catch {
    // Backend yo'q bo'lsa — static login
    if (form.email === 'admin@test.com' && form.password === 'admin123') {
      authStore.setAuth(DEMO_USER, 'demo-token-12345')
      await router.push('/dashboard')
    } else {
      error.value = 'Email yoki parol noto\'g\'ri'
    }
  } finally {
    loading.value = false
  }
}
</script>