    <template>
    <div></div>
    </template>

    <script setup lang="ts">
    definePageMeta({ middleware: 'auth' })

    onMounted(() => {
    navigateTo('/dashboard')
    })
    </script>