<script setup lang="ts">
const config = useRuntimeConfig()
const token = useCookie<string | null>('gkii_jemaat_token', { sameSite: 'lax' })
const data = useCookie<{ nama: string } | null>('gkii_jemaat_data', { sameSite: 'lax' })
const error = ref('')

const errors: Record<string, string> = {
  konfigurasi_google_belum_lengkap: 'Login Google belum dikonfigurasi oleh administrator.',
  login_google_tidak_dapat_diverifikasi: 'Proses login Google tidak dapat diverifikasi. Silakan coba lagi.',
  email_google_belum_diaktifkan: 'Email Google ini belum diaktifkan sebagai akun jemaat. Hubungi admin gereja.',
  login_google_gagal: 'Login Google belum berhasil. Silakan coba lagi.'
}

onMounted(async () => {
  const hash = new URLSearchParams(window.location.hash.slice(1))
  const returnedToken = hash.get('token')
  const nama = hash.get('nama')
  const returnedError = hash.get('error')

  if (returnedToken && nama) {
    token.value = returnedToken
    data.value = { nama }
    window.history.replaceState({}, document.title, window.location.pathname)
    await navigateTo('/portal')
    return
  }

  if (returnedError) {
    error.value = errors[returnedError] ?? 'Login Google belum berhasil.'
    window.history.replaceState({}, document.title, window.location.pathname)
  }
})

const googleLoginUrl = `${config.public.apiBase}/auth/google`
useHead({ title: 'Portal Jemaat | GKII Jajar Solo' })
</script>

<template>
  <main class="portal-login">
    <section>
      <NuxtLink to="/" class="brand">GKII Jajar Solo</NuxtLink>
      <p class="label">PORTAL JEMAAT</p>
      <h1>Masuk ke layanan jemaat</h1>
      <p>Gunakan akun Google yang sudah didaftarkan dan disetujui oleh admin gereja.</p>
      <div v-if="error" class="alert alert-danger" role="alert">{{ error }}</div>
      <a :href="googleLoginUrl" class="google-button">
        <span aria-hidden="true">G</span>
        Masuk dengan Google
      </a>
      <p class="help-text">Belum bisa masuk? Hubungi admin GKII Jajar Solo agar email Google Anda diaktifkan.</p>
    </section>
  </main>
</template>

<style scoped>
.portal-login{align-items:center;background:var(--gkii-cream);display:flex;justify-content:center;min-height:100vh;padding:1.5rem}.portal-login section{background:var(--gkii-surface);box-shadow:0 1rem 2.5rem rgb(24 33 38 / 10%);max-width:28rem;padding:2rem;width:100%}.brand{color:var(--gkii-green-900);font-weight:700;text-decoration:none}.label{color:var(--gkii-gold-500);font-size:.75rem;font-weight:700;letter-spacing:.12em;margin-top:2rem}.google-button{align-items:center;border:1px solid var(--gkii-border);color:var(--gkii-text);display:flex;font-weight:700;gap:.8rem;justify-content:center;margin-top:1.5rem;min-height:48px;text-decoration:none}.google-button:hover{background:var(--gkii-cream);color:var(--gkii-green-900)}.google-button span{color:#4285f4;font-size:1.3rem;font-weight:800}.help-text{color:var(--gkii-muted);font-size:.9rem;margin:1.5rem 0 0}.google-button:focus-visible{outline:3px solid var(--gkii-gold-500);outline-offset:3px}
</style>
