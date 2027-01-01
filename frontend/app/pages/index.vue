<script setup lang="ts">
type JadwalPelayanan = {
  idJadwal: number
  judul: string
  tanggal: string
  waktu: string
  tempat: string
  deskripsi: string | null
  polaPengulangan: 'SEKALI' | 'MINGGUAN'
}

type Kegiatan = {
  idKegiatan: number
  judul: string
  tanggal: string
  waktu: string
  tempat: string
  deskripsi: string | null
  gambar: string | null
}

type InformasiPublik = {
  idInformasi: number
  judul: string
  kategori: string
  konten: string
  tanggalPublikasi: string
}

// Data kontak sementara agar tampilan publik tetap utuh sebelum data resmi disiapkan.
const gereja = {
  alamat: '—',
  mapsUrl: '',
  mapEmbedUrl: '',
  petunjukDatang: '—',
  whatsapp: '—',
  whatsappUrl: '',
  instagram: '—',
  instagramUrl: '',
  email: '',
  kalimatKhas: 'Bertumbuh bersama sebagai bagian dari keluarga GKII.',
  fotoUtama: ''
}

const sinode = {
  nama: 'Gereja Kemah Injil Indonesia',
  sejak: '1928',
  visi: 'Injil untuk semua orang',
  tema: 'Growing Together',
  ayat: 'Efesus 4:15–16',
  situs: 'https://kemah-injil.org/'
}

const { apiFetch } = useApi()

const { data: daftarJadwal, pending: jadwalPending, error: jadwalError } = await useAsyncData(
  'jadwal-pelayanan-terdekat',
  async () => (await apiFetch<JadwalPelayanan[]>('/public/jadwal-pelayanan')).data
)

const { data: daftarKegiatan, pending: kegiatanPending, error: kegiatanError } = await useAsyncData(
  'kegiatan-publik',
  async () => (await apiFetch<Kegiatan[]>('/public/kegiatan')).data
)

const { data: daftarInformasi, pending: informasiPending, error: informasiError } = await useAsyncData(
  'informasi-publik',
  async () => (await apiFetch<InformasiPublik[]>('/public/informasi')).data
)

const jadwalUntukHero = computed(() => daftarJadwal.value?.slice(0, 4) ?? [])
const indeksJadwalAktif = ref(0)
const carouselDijeda = ref(false)
const carouselSiap = ref(false)
let carouselTimer: ReturnType<typeof setInterval> | undefined

const jadwalAktif = computed(() => jadwalUntukHero.value[indeksJadwalAktif.value] ?? null)
const jadwalMingguan = computed(() => daftarJadwal.value?.filter((jadwal) => jadwal.polaPengulangan === 'MINGGUAN') ?? [])
const kegiatanUnggulan = computed(() => daftarKegiatan.value?.slice(0, 3) ?? [])
const informasiTerbaru = computed(() => daftarInformasi.value?.slice(0, 3) ?? [])

function hentikanCarousel() {
  if (carouselTimer) clearInterval(carouselTimer)
  carouselTimer = undefined
}

function tampilkanJadwal(indeks: number, jedaOtomatis = true) {
  indeksJadwalAktif.value = indeks
  if (jedaOtomatis) {
    carouselDijeda.value = true
    hentikanCarousel()
  }
}

function jadwalBerikutnya() {
  if (!jadwalUntukHero.value.length) return
  tampilkanJadwal((indeksJadwalAktif.value + 1) % jadwalUntukHero.value.length, false)
}

function jadwalSebelumnya() {
  if (!jadwalUntukHero.value.length) return
  tampilkanJadwal(
    (indeksJadwalAktif.value - 1 + jadwalUntukHero.value.length) % jadwalUntukHero.value.length
  )
}

function mulaiCarousel() {
  hentikanCarousel()
  if (carouselDijeda.value || jadwalUntukHero.value.length < 2) return
  carouselTimer = setInterval(jadwalBerikutnya, 8000)
}

watch(jadwalUntukHero, (jadwal) => {
  if (indeksJadwalAktif.value >= jadwal.length) indeksJadwalAktif.value = 0
  if (carouselSiap.value) mulaiCarousel()
}, { immediate: true })

onMounted(() => {
  carouselSiap.value = true
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) carouselDijeda.value = true
  mulaiCarousel()
})

onBeforeUnmount(hentikanCarousel)

function formatTanggal(tanggal: string) {
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(new Date(tanggal))
}

function formatHari(tanggal: string) {
  return new Intl.DateTimeFormat('id-ID', { weekday: 'long' }).format(new Date(tanggal))
}

function formatWaktu(waktu: string) {
  return `${waktu.slice(0, 5)} WIB`
}

useHead({ title: 'GKII Jajar Solo' })
</script>

<template>
  <div class="homepage">
    <section id="beranda" class="arrival-hero">
      <div class="home-container hero-layout">
        <div><p class="eyebrow">GKII Jajar • Surakarta</p><h1>Bertumbuh dalam Firman,<br class="desktop-break"> Melayani dengan Kasih.</h1></div>
        <div class="hero-description"><p>GKII Jajar Solo adalah bagian dari {{ sinode.nama }}. Datang beribadah, berjumpa dengan komunitas, dan temukan ruang untuk melayani bersama.</p><div class="hero-actions"><a href="#jadwal" class="pill pill-lime">Lihat Jadwal Pelayanan</a><NuxtLink to="/profil-gereja" class="pill pill-outline">Profil Gereja</NuxtLink></div></div>
      </div>
    </section>
    <section class="section-space section-rule">
      <div class="home-container editorial-grid">
        <div><p class="eyebrow">Pengenalan</p><h2>Rumah Doa &amp;<br> Persekutuan</h2></div>
        <div class="intro-copy"><p>{{ gereja.kalimatKhas }} GKII Jajar Solo hadir sebagai ruang untuk beribadah, bersekutu, dan melayani bersama.</p><p class="muted">{{ sinode.nama }} bertumbuh sejak {{ sinode.sejak }} dengan visi “{{ sinode.visi }}”. Tema {{ sinode.tema }} berakar pada {{ sinode.ayat }}.</p><NuxtLink to="/profil-gereja" class="text-link">Baca Sejarah &amp; Visi Misi <span aria-hidden="true">→</span></NuxtLink></div>
      </div>
    </section>
    <section id="jadwal" class="section-space section-rule">
      <div class="home-container editorial-grid editorial-grid--reverse">
        <div><p class="eyebrow">Pelayanan</p><h2>Kehidupan Bergereja</h2><p class="muted">Waktu untuk hadir bersama dalam ibadah dan persekutuan setiap minggu.</p><NuxtLink to="/jadwal-pelayanan" class="text-link">Lihat jadwal lengkap <span aria-hidden="true">→</span></NuxtLink></div>
        <div>
          <p v-if="jadwalPending" class="state-message" role="status">Memuat jadwal pelayanan…</p>
          <p v-else-if="jadwalError" class="state-message" role="alert">Jadwal belum dapat dimuat. Silakan coba kembali nanti.</p>
          <ol v-else-if="jadwalMingguan.length" class="service-list"><li v-for="(jadwal, index) in jadwalMingguan" :key="jadwal.idJadwal"><span class="service-number">{{ String(index + 1).padStart(2, '0') }}</span><div><h3>{{ jadwal.judul }}</h3><p>{{ formatHari(jadwal.tanggal) }} · {{ formatWaktu(jadwal.waktu) }} · {{ jadwal.tempat }}</p><p v-if="jadwal.deskripsi">{{ jadwal.deskripsi }}</p></div></li></ol>
          <p v-else class="state-message">Jadwal mingguan belum tersedia.</p>
        </div>
      </div>
    </section>
    <section class="section-space section-rule">
      <div class="home-container">
        <div class="section-heading"><div><p class="eyebrow">Dokumentasi Kegiatan</p><h2>Momen Kebersamaan Jemaat</h2></div><NuxtLink to="/kegiatan" class="pill pill-white">Lihat Semua Kegiatan</NuxtLink></div>
        <p v-if="kegiatanPending" class="state-message" role="status">Memuat kegiatan…</p>
        <p v-else-if="kegiatanError" class="state-message" role="alert">Kegiatan belum dapat dimuat. Silakan coba kembali nanti.</p>
        <div v-else-if="kegiatanUnggulan.length" class="event-grid">
          <article v-for="kegiatan in kegiatanUnggulan" :key="kegiatan.idKegiatan" class="event-card">
            <img v-if="kegiatan.gambar" :src="kegiatan.gambar" :alt="kegiatan.judul" loading="lazy">
            <div v-else class="event-placeholder"><UiIcon name="calendar" /><span>Dokumentasi belum tersedia</span></div>
            <div class="event-copy"><p class="eyebrow">{{ formatTanggal(kegiatan.tanggal) }}</p><h3>{{ kegiatan.judul }}</h3><p>{{ kegiatan.tempat }} · {{ formatWaktu(kegiatan.waktu) }}</p><p v-if="kegiatan.deskripsi" class="excerpt">{{ kegiatan.deskripsi }}</p></div>
          </article>
        </div>
        <p v-else class="state-message">Kegiatan berikutnya sedang disiapkan.</p>
      </div>
    </section>
    <section class="section-space">
      <div class="home-container bulletin-grid">
        <article class="bulletin">
          <div class="bulletin-heading"><h2>Informasi Terbaru</h2><NuxtLink to="/informasi">Semua Informasi</NuxtLink></div>
          <p v-if="informasiPending" class="state-message" role="status">Memuat informasi…</p>
          <p v-else-if="informasiError" class="state-message" role="alert">Informasi belum dapat dimuat. Silakan coba kembali nanti.</p>
          <div v-else-if="informasiTerbaru.length" class="news-list"><div v-for="informasi in informasiTerbaru" :key="informasi.idInformasi" class="bulletin-row"><p class="eyebrow">{{ formatTanggal(informasi.tanggalPublikasi) }}</p><h3>{{ informasi.judul }}</h3><p class="excerpt">{{ informasi.konten }}</p></div></div>
          <p v-else class="state-message">Belum ada informasi terbaru.</p>
          <NuxtLink to="/informasi" class="text-link bulletin-link">Baca Informasi Selengkapnya <span aria-hidden="true">→</span></NuxtLink>
        </article>
        <article class="bulletin" @mouseenter="hentikanCarousel" @mouseleave="mulaiCarousel" @focusin="carouselDijeda = true; hentikanCarousel()">
          <div class="bulletin-heading"><h2>Jadwal Pelayanan Terdekat</h2><NuxtLink to="/jadwal-pelayanan">Lihat Jadwal</NuxtLink></div>
          <p v-if="jadwalPending" class="state-message" role="status">Memuat jadwal…</p>
          <p v-else-if="jadwalError" class="state-message" role="alert">Jadwal belum dapat dimuat. Silakan coba kembali nanti.</p>
          <template v-else-if="jadwalAktif">
            <div class="bulletin-row featured-schedule"><div><h3>{{ jadwalAktif.judul }}</h3><p>{{ jadwalAktif.tempat }}</p><p>{{ formatTanggal(jadwalAktif.tanggal) }}</p></div><span class="time-badge">{{ formatWaktu(jadwalAktif.waktu) }}</span></div>
            <div v-if="jadwalUntukHero.length > 1" class="schedule-controls"><span>{{ indeksJadwalAktif + 1 }} / {{ jadwalUntukHero.length }}</span><div><button aria-label="Tampilkan jadwal sebelumnya" @click="jadwalSebelumnya">←</button><button aria-label="Tampilkan jadwal berikutnya" @click="tampilkanJadwal((indeksJadwalAktif + 1) % jadwalUntukHero.length)">→</button></div></div>
          </template>
          <p v-else class="state-message">Jadwal pelayanan belum tersedia.</p>
          <NuxtLink to="/jadwal-pelayanan" class="text-link bulletin-link">Buka Jadwal Pelayanan <span aria-hidden="true">→</span></NuxtLink>
        </article>
      </div>
    </section>
  </div>
</template>

<style scoped>
.homepage{background:var(--color-canvas);color:var(--color-text)}
.home-container{width:100%;max-width:1440px;margin-inline:auto;padding-inline:32px}
.arrival-hero{min-height:640px;display:flex;align-items:flex-end;padding-block:80px;background:linear-gradient(180deg,rgb(17 17 17 / 18%) 0%,rgb(17 17 17 / 30%) 35%,var(--color-primary) 100%),url('/images/church-hero-placeholder.png') center 40%/cover no-repeat;color:white}
.hero-layout{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);align-items:end;gap:48px}
.eyebrow{font:700 .72rem/1.5 var(--gkii-font-body);letter-spacing:.06em;text-transform:uppercase;color:var(--color-muted);margin:0 0 16px}
.arrival-hero .eyebrow{color:var(--site-accent)}
h1{font-size:clamp(2.5rem,4.2vw,4.5rem);line-height:1.16;letter-spacing:-.035em;margin:24px 0 0}
h2{font-size:clamp(1.9rem,2.6vw,2.5rem);line-height:1.3;margin:0 0 20px}
h3{font-family:var(--gkii-font-body);font-size:1.15rem;line-height:1.4;margin:0 0 6px}
.hero-description p{color:#e6e6e2;font-size:.95rem;line-height:1.7;margin:0 0 18px}
.hero-actions{display:flex;flex-wrap:wrap;gap:12px}
.pill{display:inline-flex;justify-content:center;align-items:center;min-height:44px;padding:11px 23px;border:1px solid transparent;border-radius:var(--radius-md);text-decoration:none;font-size:.8rem;font-weight:700;line-height:1.5;transition:background .15s}
.pill-lime{background:var(--site-accent);color:#111}.pill-lime:hover{background:#c9f48c;color:#111}
.pill-outline{border-color:#ffffff70;color:white}.pill-outline:hover{background:#ffffff15;color:white}
.pill-white{background:white;border-color:var(--site-line);color:#111}.pill-white:hover{background:var(--site-paper-deep);color:#111}
.section-space{padding-block:80px}.section-rule{border-bottom:1px solid var(--site-line)}
.editorial-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2fr);gap:48px}.editorial-grid--reverse> :first-child{order:2}.editorial-grid--reverse> :last-child{order:1}
.muted,.service-list p,.event-copy>p:not(.eyebrow),.bulletin-row>p,.featured-schedule p{color:var(--color-muted);font-size:.875rem;line-height:1.6}
.intro-copy{max-width:760px}.intro-copy>p{line-height:1.75;margin-bottom:20px}
.text-link{display:inline-flex;align-items:center;gap:16px;min-height:44px;color:var(--site-ink);font-size:.85rem;font-weight:700;text-decoration:none;border:0;border-bottom:1px solid currentColor;background:none;padding:8px 0;width:fit-content}
.text-link:hover{color:var(--site-green)}.text-link span{font-size:1.25rem}
.service-list{list-style:none;padding:0;margin:0;border-top:1px solid var(--site-line)}
.service-list li{display:grid;grid-template-columns:88px minmax(0,1fr);gap:24px;padding:24px 0;border-bottom:1px solid var(--site-line)}
.service-number{font-size:.75rem;font-weight:700;color:var(--site-muted);padding-top:6px}
.service-list h3{font-size:1.5rem}.service-list p{margin:0 0 4px}
.section-heading{display:flex;justify-content:space-between;align-items:end;gap:24px;margin-bottom:32px}.section-heading h2{margin:0}.section-heading>.pill{flex-shrink:0}
.event-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px}
.event-card{background:var(--color-surface);border:1px solid var(--color-border);border-radius:var(--radius-lg);overflow:hidden}
.event-card img,.event-placeholder{width:100%;aspect-ratio:8/5;object-fit:cover;display:block}
.event-placeholder{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;background:#e5e8df;color:var(--site-muted);font-size:.8rem}.event-placeholder svg{width:32px;height:32px}
.event-copy{padding:24px}.event-copy .eyebrow{font-size:.67rem;margin-bottom:12px}.event-copy p:last-child{margin-bottom:0}
.excerpt{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}
.bulletin-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:32px}
.bulletin{background:var(--color-surface);border:1px solid var(--color-border);border-radius:var(--radius-lg);padding:32px;display:flex;flex-direction:column;min-height:340px}
.bulletin-heading{display:flex;align-items:baseline;justify-content:space-between;gap:16px;margin-bottom:12px}
.bulletin-heading h2{font:700 .72rem/1.5 var(--gkii-font-body);text-transform:uppercase;letter-spacing:.04em;color:var(--site-muted)}
.bulletin-heading a{font-size:.78rem;font-weight:700;color:var(--site-ink);text-decoration:none;flex-shrink:0;padding-block:12px}
.bulletin-row{padding:20px 0;border-bottom:1px solid var(--site-line)}.bulletin-row:last-child{border:0}
.bulletin-row .eyebrow{font-size:.7rem;margin-bottom:6px}.bulletin-row p{margin-bottom:4px}
.featured-schedule{display:flex;align-items:start;gap:16px;justify-content:space-between}
.time-badge{background:var(--site-paper-deep);border-radius:999px;padding:4px 12px;font-size:.7rem;font-weight:700;white-space:nowrap}
.bulletin-link{margin-top:auto;padding-top:24px;border:0}
.schedule-controls{display:flex;align-items:center;justify-content:space-between;color:var(--site-muted);font-size:.75rem;margin-bottom:24px}
.schedule-controls button{width:44px;height:44px;background:white;border:1px solid var(--site-line);border-radius:50%;margin-left:8px;color:var(--site-ink)}
.state-message{padding:20px 0;color:var(--site-muted);border-top:1px solid var(--site-line);margin:0;min-height:0}
@media(min-width:1600px){.arrival-hero{min-height:720px}}
@media(max-width:991.98px){.hero-layout{grid-template-columns:1fr;gap:24px}.hero-description{max-width:580px}.arrival-hero{padding-block:56px}.editorial-grid{grid-template-columns:1fr;gap:32px}.editorial-grid--reverse> :first-child,.editorial-grid--reverse> :last-child{order:initial}.event-grid{gap:16px}.event-copy{padding:18px}.bulletin{padding:24px}.bulletin-grid{gap:20px}.bulletin-heading{flex-wrap:wrap;gap:0}.section-space{padding-block:64px}}
@media(max-width:575.98px){.home-container{padding-inline:20px}.arrival-hero{min-height:620px;padding-block:40px;background-position:55% center}h1{font-size:2.55rem;line-height:1.12;margin-top:16px}.desktop-break{display:none}.hero-description p{font-size:.875rem}.hero-actions{gap:8px}.pill{padding-inline:18px}.section-space{padding-block:48px}.section-heading{align-items:start;flex-direction:column;gap:16px}.event-grid,.bulletin-grid{grid-template-columns:1fr}.service-list li{grid-template-columns:28px minmax(0,1fr);gap:16px}.service-list h3{font-size:1.25rem}.bulletin{padding:24px;min-height:300px}.featured-schedule{flex-wrap:wrap}.section-heading h2{max-width:14ch}}
@media(prefers-reduced-motion:reduce){.pill{transition:none}}
</style>
