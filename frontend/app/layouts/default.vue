<script setup lang="ts">
const menuTerbuka = ref(false)

function tutupMenu() {
  menuTerbuka.value = false
}
</script>

<template>
  <div class="d-flex min-vh-100 flex-column">
    <a class="skip-link" href="#konten-utama">
      Lewati ke konten utama
    </a>

    <header class="site-header">
      <nav
        class="container d-flex align-items-center justify-content-between gap-3 py-3"
        aria-label="Navigasi utama"
      >
        <NuxtLink
          to="/"
          class="brand-link text-decoration-none text-gkii-green"
          @click="tutupMenu"
        >
          <span class="brand-lockup">
            <img src="/images/gkii-logo.png" alt="" class="brand-logo">
            <span>
              <span class="brand-mark">GKII Jajar Solo</span>
              <span class="brand-place d-block">Gereja Kemah Injil Indonesia</span>
            </span>
          </span>
        </NuxtLink>

        <div class="d-none d-lg-flex align-items-center gap-4">
          <NuxtLink class="nav-link" to="/#beranda">
            Beranda
          </NuxtLink>

          <NuxtLink class="nav-link" to="/profil-gereja">
            Profil Gereja
          </NuxtLink>

          <NuxtLink class="nav-link" to="/kegiatan">
            Kegiatan
          </NuxtLink>

          <NuxtLink class="nav-link" to="/jadwal-pelayanan">
            Jadwal Pelayanan
          </NuxtLink>

          <NuxtLink class="nav-link" to="/informasi">
            Informasi
          </NuxtLink>

        </div>

        <div class="d-flex align-items-center gap-2">
          <NuxtLink
            to="/portal/login"
            class="btn btn-gkii-primary d-none d-lg-inline-flex"
          >
            Portal Jemaat
          </NuxtLink>

          <button
            type="button"
            class="menu-toggle d-lg-none"
            :aria-expanded="menuTerbuka"
            aria-controls="menu-mobile"
            aria-label="Buka atau tutup menu navigasi"
            @click="menuTerbuka = !menuTerbuka"
          >
            <svg
              v-if="!menuTerbuka"
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>

            <svg
              v-else
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
      </nav>

      <div
        v-if="menuTerbuka"
        id="menu-mobile"
        class="mobile-menu d-lg-none border-top"
      >
        <div class="container py-3">
          <div class="d-flex flex-column">
            <NuxtLink
              class="mobile-nav-link"
              to="/#beranda"
              @click="tutupMenu"
            >
              Beranda
            </NuxtLink>

            <NuxtLink
              class="mobile-nav-link"
              to="/profil-gereja"
              @click="tutupMenu"
            >
              Profil Gereja
            </NuxtLink>

            <NuxtLink
              class="mobile-nav-link"
              to="/kegiatan"
              @click="tutupMenu"
            >
              Kegiatan
            </NuxtLink>

            <NuxtLink
              class="mobile-nav-link"
              to="/jadwal-pelayanan"
              @click="tutupMenu"
            >
              Jadwal Pelayanan
            </NuxtLink>

            <NuxtLink
              class="mobile-nav-link"
              to="/informasi"
              @click="tutupMenu"
            >
              Informasi
            </NuxtLink>

            <NuxtLink
              class="mobile-nav-link"
              to="/portal/login"
              @click="tutupMenu"
            >
              Portal Jemaat
            </NuxtLink>

            <NuxtLink
              to="/#lokasi"
              class="btn btn-gkii-primary mt-3"
              @click="tutupMenu"
            >
              Lokasi & Kontak
            </NuxtLink>
          </div>
        </div>
      </div>
    </header>

    <main id="konten-utama" class="flex-grow-1">
      <slot />
    </main>

    <footer id="kontak" class="site-footer text-white">
      <div id="lokasi" class="footer-container footer-grid">
        <div>
          <div class="brand-lockup footer-brand"><img src="/images/gkii-logo.png" alt="" class="brand-logo"><div><strong>GKII Jajar Solo</strong><p>Gereja Kemah Injil Indonesia • Jemaat Jajar</p></div></div>
          <dl class="footer-contact-list"><div><dt>Alamat</dt><dd>—</dd></div><div><dt>WhatsApp</dt><dd>—</dd></div><div><dt>Email</dt><dd>—</dd></div><div><dt>Instagram</dt><dd>—</dd></div></dl>
        </div>
        <div><h2 class="footer-heading">Jelajahi</h2><div class="footer-nav"><NuxtLink to="/">Beranda</NuxtLink><NuxtLink to="/profil-gereja">Profil Gereja</NuxtLink><NuxtLink to="/kegiatan">Kegiatan</NuxtLink><NuxtLink to="/jadwal-pelayanan">Jadwal Pelayanan</NuxtLink><NuxtLink to="/informasi">Informasi</NuxtLink><NuxtLink to="/portal/login">Portal Jemaat</NuxtLink></div></div>
        <div><h2 class="footer-heading">Portal Jemaat</h2><p class="footer-description">Masuk untuk mengakses informasi keluarga, riwayat pelayanan, dan layanan pengajuan surat jemaat.</p><NuxtLink to="/portal/login" class="footer-cta">Masuk Portal Jemaat</NuxtLink></div>
      </div>
      <div class="footer-container footer-bottom"><span>© {{ new Date().getFullYear() }} GKII Jajar Solo. Seluruh hak cipta dilindungi.</span><span>Melayani dengan Kasih &amp; Kebenaran</span></div>
    </footer>
  </div>
</template>

<style scoped>
.skip-link {
  background: var(--gkii-green-900);
  color: white;
  left: 1rem;
  padding: 0.75rem 1rem;
  position: fixed;
  top: -4rem;
  transition: top 180ms ease;
  z-index: 1100;
}

.skip-link:focus {
  top: 1rem;
}

.brand-link {
  line-height: 1;
}

.brand-lockup {
  align-items: center;
  display: inline-flex;
  gap: 0.65rem;
}

.brand-logo {
  height: 3rem;
  object-fit: contain;
  width: 3rem;
}

.brand-mark {
  font-size: 1.4rem;
  font-weight: 800;
  letter-spacing: -0.07em;
}

.brand-place {
  color: var(--site-green-dark);
  font-size: 0.66rem;
  font-weight: 700;
  letter-spacing: 0.13em;
  margin-top: 0.25rem;
  text-transform: uppercase;
}

.site-header {
  background: var(--site-paper);
  border-bottom: 1px solid var(--gkii-border);
  position: relative;
  z-index: 10;
}

.nav-link,
.mobile-nav-link {
  color: var(--gkii-text);
  font-weight: 500;
  text-decoration: none;
}

.nav-link {
  font-size: 0.93rem;
  padding: 0.5rem 0;
  position: relative;
}

.nav-link:hover,
.nav-link.router-link-active,
.mobile-nav-link:hover,
.mobile-nav-link.router-link-active {
  color: var(--gkii-navy-900);
}

.nav-link.router-link-active::after {
  background: var(--gkii-gold-500);
  bottom: 0;
  content: '';
  height: 2px;
  left: 0;
  position: absolute;
  right: 0;
}

.menu-toggle {
  align-items: center;
  background: transparent;
  border: 1px solid var(--gkii-border);
  color: var(--gkii-navy-900);
  display: inline-flex;
  height: 44px;
  justify-content: center;
  padding: 0;
  width: 44px;
}

.menu-toggle svg {
  height: 1.4rem;
  width: 1.4rem;
}

.mobile-menu {
  background: var(--gkii-surface);
}

.mobile-nav-link {
  border-bottom: 1px solid var(--gkii-border);
  padding: 0.9rem 0;
}

.site-footer {
  background: var(--gkii-navy-900);
}

.footer-title {
  font-family: var(--gkii-font-display);
  font-size: clamp(1.55rem, 3vw, 2rem);
  line-height: 1.15;
  max-width: 30rem;
}

.footer-copy {
  color: #d9dfef;
  max-width: 35rem;
}

.footer-link {
  color: white;
  display: inline-block;
  font-size: 0.9rem;
  margin-left: 1.25rem;
  text-decoration-color: rgb(255 255 255 / 45%);
  text-underline-offset: 0.25rem;
}

.footer-link:hover {
  color: #fff;
  text-decoration-thickness: 2px;
}

.menu-toggle:focus-visible,
.nav-link:focus-visible,
.mobile-nav-link:focus-visible,
.brand-link:focus-visible {
  outline: 3px solid var(--gkii-gold-500);
  outline-offset: 3px;
}

@media (prefers-reduced-motion: reduce) {
  .skip-link {
    transition: none;
  }
}

@media (max-width: 767.98px) {
  .footer-link {
    margin: 1rem 1.25rem 0 0;
  }
}
</style>

<style scoped>
.site-header{background:var(--site-paper)!important}.site-header nav{min-height:72px}.site-header .btn{border-radius:999px}.site-footer{background:var(--site-green-dark)}.footer-contacts{border-top:1px solid #ffffff30;display:grid;grid-template-columns:repeat(4,1fr);gap:1.5rem}.footer-contacts strong{font-size:.75rem;text-transform:uppercase;letter-spacing:.05em;color:#d9ded3}.footer-contacts p{margin:.5rem 0 0}.nav-link.router-link-active::after{background:var(--site-ink)}
@media(max-width:767.98px){.footer-contacts{grid-template-columns:1fr 1fr}}
</style>
<style scoped>
.site-header nav{max-width:1440px;padding-inline:32px!important;min-height:72px}
.brand-logo{width:36px;height:36px}.brand-mark{font-size:.85rem;letter-spacing:0;font-weight:700;color:var(--site-ink)}
.brand-place{font-size:.65rem;letter-spacing:.04em;text-transform:none;color:var(--site-muted)}
.site-header .nav-link{font-size:.8rem;color:var(--site-muted)}.site-header .nav-link.router-link-active{color:var(--site-ink)}
.site-header .btn{background:var(--site-ink);border-color:var(--site-ink);color:white;font-size:.8rem;padding:12px 24px}
.footer-container{max-width:1440px;margin-inline:auto;padding-inline:32px}
.footer-grid{display:grid;grid-template-columns:1.3fr 1fr .85fr;gap:48px;padding-block:56px}
.footer-brand{margin-bottom:24px}.footer-brand p{font-size:.8rem;margin:4px 0 0;color:#d4dbd3}
.footer-contact-list{font-size:.8rem;margin:0}.footer-contact-list>div{display:flex;gap:16px;margin-top:8px}.footer-contact-list dt{min-width:82px;font-weight:500;color:#c2d1bc}.footer-contact-list dd{margin:0}
.footer-heading{font:700 .72rem/1.5 var(--gkii-font-body);text-transform:uppercase;letter-spacing:.05em;color:#bfc9bd;margin:0 0 20px}
.footer-nav{display:grid;grid-template-columns:1fr 1fr;gap:16px 24px}.footer-nav a{color:#e0e6dd;text-decoration:none;font-size:.8rem;min-height:28px}.footer-nav a:hover{text-decoration:underline}
.footer-description{font-size:.85rem;line-height:1.65;color:#d4dbd3}
.footer-cta{display:inline-flex;align-items:center;min-height:44px;border-radius:999px;background:var(--site-accent);color:#111;padding:12px 24px;text-decoration:none;font-size:.8rem;font-weight:700}
.footer-bottom{border-top:1px solid #ffffff20;display:flex;justify-content:space-between;gap:24px;padding-block:24px;font-size:.75rem;color:#bdc7bb}.footer-bottom span:last-child{color:var(--site-accent)}
@media(max-width:1199.98px){.site-header .gap-4{gap:16px!important}.footer-grid{gap:32px}}
@media(max-width:991.98px){.footer-grid{grid-template-columns:1fr 1fr}.footer-grid>div:first-child{grid-column:1/-1}}
@media(max-width:575.98px){.site-header nav,.footer-container{padding-inline:20px!important}.footer-grid{grid-template-columns:1fr;gap:32px;padding-block:40px}.footer-bottom{flex-direction:column;gap:12px}.brand-place{font-size:.6rem}}
</style>
