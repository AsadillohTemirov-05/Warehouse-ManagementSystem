<template>
  <div class="min-h-screen bg-slate-50 flex">

    <!-- Sidebar -->    
    <aside
      class="fixed inset-y-0 left-0 z-50 flex flex-col bg-white border-r border-slate-200 transition-all duration-300"
      :class="open ? 'w-64' : 'w-16'"
    >
      <!-- Logo -->
      <div class="flex items-center h-16 px-4 border-b border-slate-200">
        <div class="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
          <UIcon name="i-heroicons-building-storefront" class="w-5 h-5 text-white" />
        </div>
        <span v-show="open" class="ml-3 font-bold text-slate-800 text-lg whitespace-nowrap">WMS</span>
      </div>

      <!-- Nav -->
      <nav class="flex-1 overflow-y-auto p-2 space-y-0.5">
        <template v-for="item in navItems" :key="item.label">
          <div v-if="item.divider" class="my-2 border-t border-slate-100" />
          <NuxtLink
            v-else-if="item.to"
            :to="item.to"
            class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors"
            :class="isActive(item.to)
              ? 'bg-blue-600 text-white'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'"
          >
            <UIcon :name="item.icon!" class="w-5 h-5 flex-shrink-0" />
            <span v-show="open" class="truncate">{{ item.label }}</span>
          </NuxtLink>
        </template>
      </nav>

      <!-- User -->
      <div class="p-3 border-t border-slate-200">
        <div class="flex items-center gap-3 px-2 py-1">
          <div class="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-sm flex-shrink-0">
            {{ authStore.user?.fullName?.charAt(0)?.toUpperCase() || 'U' }}
          </div>
          <div v-show="open" class="flex-1 min-w-0">
            <p class="text-sm font-medium text-slate-800 truncate">{{ authStore.user?.fullName }}</p>
            <p class="text-xs text-slate-400 capitalize">{{ authStore.user?.role }}</p>
          </div>
        </div>
      </div>
    </aside>

    <!-- Main -->
    <div
      class="flex-1 flex flex-col min-h-screen transition-all duration-300"
      :class="open ? 'ml-64' : 'ml-16'"
    >
      <!-- Header -->
      <header class="sticky top-0 z-40 bg-white border-b border-slate-200 h-16 flex items-center px-4 gap-4">
        <button
          class="p-2 rounded-lg text-slate-500 hover:bg-slate-100 transition-colors"
          @click="open = !open"
        >
          <UIcon :name="open ? 'i-heroicons-chevron-left' : 'i-heroicons-bars-3'" class="w-5 h-5" />
        </button>

        <h1 class="text-lg font-semibold text-slate-800 flex-1">{{ pageTitle }}</h1>

        <button
          class="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-slate-600 hover:bg-red-50 hover:text-red-600 transition-colors"
          @click="logout"
        >
          <UIcon name="i-heroicons-arrow-right-on-rectangle" class="w-4 h-4" />
          <span class="hidden sm:block">Chiqish</span>
        </button>
      </header>

      <!-- Content -->
      <main class="flex-1 p-6">
        <NuxtPage />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useAuthStore } from '~/stores/auth'

const authStore = useAuthStore()
const route = useRoute()
const router = useRouter()
const open = ref(true)

interface NavItem {
  to?: string
  icon?: string
  label: string
  divider?: boolean
}

const navItems: NavItem[] = [
  { to: '/dashboard', icon: 'i-heroicons-squares-2x2', label: 'Dashboard' },
  { divider: true, label: 'd1' },
  { to: '/products', icon: 'i-heroicons-cube', label: 'Mahsulotlar' },
  { to: '/warehouses', icon: 'i-heroicons-building-office-2', label: 'Omborlar' },
  { to: '/inventory', icon: 'i-heroicons-clipboard-document-list', label: 'Inventar' },
  { to: '/movements', icon: 'i-heroicons-arrows-right-left', label: 'Kirim / Chiqim' },
  { to: '/suppliers', icon: 'i-heroicons-truck', label: "Ta'minotchilar" },
  { divider: true, label: 'd2' },
  { to: '/users', icon: 'i-heroicons-users', label: 'Foydalanuvchilar' },
]

const titles: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/products': 'Mahsulotlar',
  '/warehouses': 'Omborlar',
  '/inventory': 'Inventar',
  '/movements': 'Kirim / Chiqim',
  '/suppliers': "Ta'minotchilar",
  '/users': 'Foydalanuvchilar',
}

const pageTitle = computed(() => {
  const key = Object.keys(titles).find(k => route.path.startsWith(k))
  return key ? titles[key] : 'WMS'
})

function isActive(to: string): boolean {
  return route.path.startsWith(to)
}

async function logout() {
  authStore.logout()
  await router.push('/login')
}
</script>