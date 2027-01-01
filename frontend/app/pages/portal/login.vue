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
definePageMeta({ layout: 'auth' })
useHead({ title: 'Portal Jemaat | GKII Jajar Solo' })
</script>

<template>
  <div class="portal-login">
    <aside class="login-story">
      <NuxtLink to="/" class="login-brand"><img src="/images/gkii-logo.png" alt="">GKII Jajar Solo</NuxtLink>
      <div><p>PORTAL JEMAAT</p><h2>Rumah iman dan persekutuan bagi setiap keluarga jemaat.</h2><p>Akses layanan jemaat dan informasi keanggotaan GKII Jajar Solo.</p></div>
      <small>Gereja Kemah Injil Indonesia</small>
    </aside>
    <section>
      <NuxtLink to="/" class="brand">← Kembali ke Beranda</NuxtLink>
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
  </div>
</template>

<style scoped>
.portal-login{align-items:center;background:var(--gkii-cream);display:flex;justify-content:center;min-height:100vh;padding:1.5rem}.portal-login section{background:var(--gkii-surface);box-shadow:0 1rem 2.5rem rgb(24 33 38 / 10%);max-width:28rem;padding:2rem;width:100%}.brand{color:var(--gkii-green-900);font-weight:700;text-decoration:none}.label{color:var(--gkii-gold-500);font-size:.75rem;font-weight:700;letter-spacing:.12em;margin-top:2rem}.google-button{align-items:center;border:1px solid var(--gkii-border);color:var(--gkii-text);display:flex;font-weight:700;gap:.8rem;justify-content:center;margin-top:1.5rem;min-height:48px;text-decoration:none}.google-button:hover{background:var(--gkii-cream);color:var(--gkii-green-900)}.google-button span{color:#4285f4;font-size:1.3rem;font-weight:800}.help-text{color:var(--gkii-muted);font-size:.9rem;margin:1.5rem 0 0}.google-button:focus-visible{outline:3px solid var(--gkii-gold-500);outline-offset:3px}
</style>

<style scoped>
.portal-login{display:grid;grid-template-columns:1fr 1fr;padding:0;min-height:100dvh;align-items:stretch}
.login-story{display:flex;flex-direction:column;justify-content:space-between;gap:3rem;background:linear-gradient(180deg,rgb(32 60 47 / 82%),rgb(32 60 47 / 94%)),url('/images/church-hero-placeholder.png') center/cover no-repeat;color:white;padding:3rem}
.login-brand{display:flex;align-items:center;gap:.8rem;color:white;text-decoration:none;font-weight:700}
.login-brand img{height:44px;width:44px;object-fit:contain}
.login-story h2{font-size:clamp(2rem,3vw,3rem);line-height:1.3;max-width:17ch}
.login-story p{max-width:36rem;color:var(--gkii-green-100)}
.login-story small{border-top:1px solid #ffffff40;padding-top:1rem}
.portal-login section{background:transparent;box-shadow:none;max-width:36rem;margin:auto;padding:3rem;width:100%}
.portal-login h1{font-size:clamp(2rem,3vw,2.75rem)}
.google-button{background:white}.help-text{background:white;padding:1.25rem;border:1px solid var(--gkii-border);border-radius:.75rem}
@media(max-width:767.98px){.portal-login{display:block;min-height:100dvh}.login-story{display:none}.portal-login section{display:flex;flex-direction:column;justify-content:center;min-height:100dvh;padding:2rem 1.5rem;max-width:32rem;margin-inline:auto}.portal-login h1{max-width:12ch}}
</style>
