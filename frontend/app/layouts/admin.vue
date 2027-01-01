<script setup lang="ts">
type AdminData = {
  id: number
  nama: string
  email: string
  role: string
}

const sidebarTerbuka = ref(false)
const sidebarMenciut = ref(false)
const closedGroups = ref<string[]>([])
function toggleGroup(label: string) {
  closedGroups.value = closedGroups.value.includes(label) ? closedGroups.value.filter(item => item !== label) : [...closedGroups.value, label]
}
const route = useRoute()
const sidebarElement = ref<HTMLElement | null>(null)
let previousFocus: HTMLElement | null = null
let previousOverflow = ''
watch(sidebarTerbuka, async (open) => {
  if (!import.meta.client) return
  if (open) {
    previousFocus = document.activeElement as HTMLElement
    previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    await nextTick()
    sidebarElement.value?.querySelector<HTMLElement>('a,button')?.focus()
  } else {
    document.body.style.overflow = previousOverflow
    previousFocus?.focus()
  }
})
function drawerKeyboard(event: KeyboardEvent) {
  if (!sidebarTerbuka.value) return
  if (event.key === 'Escape') { tutupSidebar(); return }
  if (event.key !== 'Tab') return
  const nodes = Array.from(sidebarElement.value?.querySelectorAll<HTMLElement>('a[href],button:not([disabled])') ?? []).filter(node => node.getClientRects().length)
  const first = nodes[0], last = nodes[nodes.length - 1]
  if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus() }
  else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus() }
}
onBeforeUnmount(() => { if (sidebarTerbuka.value) document.body.style.overflow = previousOverflow })
watch(() => route.path, tutupSidebar)

type AdminNavItem = {
  label: string
  to: string
  icon: string
}

type AdminNavGroup = {
  label: string
  icon: string
  items: AdminNavItem[]
}

const navGroups: AdminNavGroup[] = [
  {
    label: 'Jemaat & Pelayanan',
    icon: 'people',
    items: [
      { label: 'Keluarga', to: '/admin/keluarga', icon: 'family' },
      { label: 'Jemaat', to: '/admin/jemaat', icon: 'member' },
      { label: 'Akun Jemaat', to: '/admin/akun-jemaat', icon: 'account' },
      { label: 'Kegiatan', to: '/admin/kegiatan', icon: 'calendar' },
      { label: 'Jadwal Pelayanan', to: '/admin/jadwal-pelayanan', icon: 'schedule' },
      { label: 'Riwayat Pelayanan', to: '/admin/riwayat-pelayanan', icon: 'history' }
    ]
  },
  {
    label: 'Persembahan & Keuangan',
    icon: 'wallet',
    items: [
      { label: 'Kategori Persembahan', to: '/admin/kategori-persembahan', icon: 'category' },
      { label: 'Persembahan', to: '/admin/persembahan', icon: 'offering' },
      { label: 'Keuangan', to: '/admin/keuangan', icon: 'finance' },
      { label: 'Laporan Keuangan', to: '/admin/laporan-keuangan', icon: 'report' }
    ]
  },
  {
    label: 'Publik & Administrasi',
    icon: 'document',
    items: [
      { label: 'Informasi Publik', to: '/admin/informasi-publik', icon: 'info' },
      { label: 'Pengajuan Surat', to: '/admin/pengajuan-surat', icon: 'letter' }
    ]
  }
]

const pageTitles: Record<string, string> = {
  '/admin/dashboard': 'Dashboard Admin',
  '/admin/keluarga': 'Keluarga',
  '/admin/jemaat': 'Jemaat',
  '/admin/akun-jemaat': 'Akun Jemaat',
  '/admin/kegiatan': 'Kegiatan',
  '/admin/jadwal-pelayanan': 'Jadwal Pelayanan',
  '/admin/riwayat-pelayanan': 'Riwayat Pelayanan',
  '/admin/kategori-persembahan': 'Kategori Persembahan',
  '/admin/persembahan': 'Persembahan',
  '/admin/keuangan': 'Keuangan',
  '/admin/laporan-keuangan': 'Laporan Keuangan',
  '/admin/informasi-publik': 'Informasi Publik',
  '/admin/pengajuan-surat': 'Pengajuan Surat'
}

const tokenAdmin = useCookie<string | null>('gkii_admin_token')
const dataAdmin = useCookie<AdminData | null>('gkii_admin_data')

function tutupSidebar() {
  sidebarTerbuka.value = false
}

function toggleSidebarDesktop() {
  sidebarMenciut.value = !sidebarMenciut.value
}

async function logout() {
  tokenAdmin.value = null
  dataAdmin.value = null
  clearNuxtData()

  await navigateTo('/admin/login')
}
</script>

<template>
  <div class="admin-shell">
    <div
      v-if="sidebarTerbuka"
      class="sidebar-backdrop d-lg-none"
      aria-hidden="true"
      @click="tutupSidebar"
    ></div>

    <aside
      id="sidebar-admin"
      ref="sidebarElement"
      @keydown="drawerKeyboard"
      class="admin-sidebar"
      :class="{ 'is-open': sidebarTerbuka, 'is-collapsed': sidebarMenciut }"
    >
      <div class="sidebar-brand">
        <button v-if="sidebarTerbuka" class="menu-toggle d-lg-none" type="button" aria-label="Tutup navigasi" @click="tutupSidebar">×</button>
        <NuxtLink
          to="/admin/dashboard"
          class="brand-link text-decoration-none"
          @click="tutupSidebar"
        >
          <span class="brand-mark" aria-hidden="true">
            <img src="/images/gkii-logo.png" alt="" class="brand-logo">
          </span>

          <span class="sidebar-brand-copy">
            <strong class="d-block">GKII Jajar Solo</strong>
            <small>Portal Manajemen</small>
          </span>
        </NuxtLink>

        <button
          type="button"
          class="sidebar-collapse-toggle d-none d-lg-inline-flex"
          :aria-label="sidebarMenciut ? 'Lebarkan sidebar' : 'Ciutkan sidebar'"
          :title="sidebarMenciut ? 'Lebarkan sidebar' : 'Ciutkan sidebar'"
          @click="toggleSidebarDesktop"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
            <path d="M8 5v14M4 8h2M4 12h2M4 16h2M12 7h7M12 12h7M12 17h7" />
          </svg>
        </button>
      </div>

      <nav class="sidebar-nav" aria-label="Navigasi admin">
        <NuxtLink
          to="/admin/dashboard"
          class="sidebar-link"
          @click="tutupSidebar"
        >
          <span class="sidebar-icon" aria-hidden="true"><UiIcon name="dashboard" /></span>
          <span class="sidebar-link-label">Dashboard</span>
        </NuxtLink>

        <section v-for="group in navGroups" :key="group.label" class="sidebar-group">
          <button type="button" class="sidebar-group-label" :aria-expanded="!closedGroups.includes(group.label)" @click="toggleGroup(group.label)">
            <span class="sidebar-icon" aria-hidden="true"><UiIcon :name="group.icon" /></span>
            <span>{{ group.label }}</span>
            <svg class="group-chevron" :class="{ 'is-closed': closedGroups.includes(group.label) }" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m6 9 6 6 6-6" /></svg>
          </button>

          <NuxtLink
            v-for="item in group.items"
            :key="item.to"
            v-show="sidebarMenciut || !closedGroups.includes(group.label)"
            :to="item.to"
            class="sidebar-link sidebar-child-link"
            :title="sidebarMenciut ? item.label : undefined"
            :aria-label="item.label"
            @click="tutupSidebar"
          >
            <span class="sidebar-icon" aria-hidden="true"><UiIcon :name="item.icon" /></span>
            <span class="sidebar-link-label">{{ item.label }}</span>
          </NuxtLink>
        </section>
      </nav>

      <div class="sidebar-footer">
        <NuxtLink
          to="/"
          class="sidebar-link"
          @click="tutupSidebar"
        >
          Lihat Situs Publik
        </NuxtLink>

        <button
          type="button"
          class="sidebar-link logout-button"
          @click="logout"
        >
          Logout
        </button>
      </div>
    </aside>

    <div class="admin-content">
      <header class="admin-header">
        <div class="d-flex align-items-center gap-3">
          <button
            type="button"
            class="menu-toggle d-lg-none"
            :aria-expanded="sidebarTerbuka"
            aria-controls="sidebar-admin"
            aria-label="Buka atau tutup navigasi admin"
            @click="sidebarTerbuka = !sidebarTerbuka"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          <div>
            <p class="header-label mb-1">AREA ADMIN · GKII JAJAR SOLO</p>
            <p class="h4 mb-0">{{ pageTitles[route.path] ?? 'Portal Manajemen Gereja' }}</p>
          </div>
        </div>

        <div class="admin-profile">
          <span class="profile-initial">
            {{ dataAdmin?.nama?.charAt(0).toUpperCase() ?? 'A' }}
          </span>

          <div class="d-none d-sm-block">
            <p class="mb-0 fw-semibold">
              {{ dataAdmin?.nama ?? 'Admin' }}
            </p>
            <small class="text-secondary">
              {{ dataAdmin?.role ?? 'Administrator' }}
            </small>
          </div>
        </div>
      </header>

      <main class="admin-main">
        <slot />
      </main>
    </div>
  </div>
</template>

<style scoped>
.admin-shell {
  background: var(--site-paper);
  display: flex;
  min-height: 100vh;
}

.admin-sidebar {
  background: var(--gkii-surface);
  border-right: 1px solid var(--gkii-border);
  color: var(--gkii-text);
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  min-height: 100vh;
  width: 17rem;
  transition: width 180ms ease;
}

.sidebar-brand {
  align-items: center;
  border-bottom: 1px solid var(--gkii-border);
  display: flex;
  justify-content: space-between;
  min-height: 5.5rem;
  padding: 1rem 1.25rem;
}

.brand-link {
  align-items: center;
  color: var(--gkii-text);
  display: flex;
  gap: 0.75rem;
  line-height: 1;
}

.brand-link small {
  color: var(--gkii-muted);
  font-size: 0.72rem;
  letter-spacing: 0.04em;
}

.brand-mark {
  align-items: center;
  background: var(--site-green-dark);
  color: white;
  display: inline-flex;
  height: 2.25rem;
  justify-content: center;
  width: 2.25rem;
}

.brand-logo {
  height: 100%;
  object-fit: contain;
  width: 100%;
}

.sidebar-nav {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 0.35rem;
  overflow-y: auto;
  padding: 1.1rem 0.85rem;
}

.sidebar-link {
  align-items: center;
  background: transparent;
  border: 0;
  color: var(--gkii-muted);
  display: flex;
  gap: 0.7rem;
  font: inherit;
  min-height: 2.65rem;
  padding: 0.55rem 0.75rem;
  border-radius: var(--radius-md);
  text-align: left;
  text-decoration: none;
  width: 100%;
}

.sidebar-link:hover,
.sidebar-link.router-link-active {
  background: var(--gkii-green-100);
  color: var(--gkii-text);
}

.sidebar-link.router-link-active {
  font-weight: 700;
}

.sidebar-group {
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
}

.sidebar-group-label {
  background: transparent;
  border: 0;
  text-align: left;
  min-height: 44px;
  align-items: center;
  color: var(--gkii-text);
  display: flex;
  font-size: 0.77rem;
  font-weight: 700;
  gap: 0.7rem;
  letter-spacing: 0.02em;
  margin: 0 0 0.3rem;
  padding: 0.35rem 0.75rem;
  width: 100%;
}

.sidebar-group-label:hover { background: var(--gkii-green-100); }
.sidebar-group-label > span:nth-child(2) { flex: 1; }
.group-chevron { height: 1rem; margin-left: auto; transition: transform 180ms ease; width: 1rem; }
.group-chevron.is-closed { transform: rotate(-90deg); }

.sidebar-child-link {
  margin-left: 0.7rem;
  padding-left: 1.2rem;
  position: relative;
  width: calc(100% - 0.7rem);
}

.sidebar-child-link::before {
  background: var(--gkii-border);
  content: '';
  height: calc(100% - 0.7rem);
  left: 0.35rem;
  position: absolute;
  top: 0.35rem;
  width: 1px;
}

.sidebar-child-link.router-link-active::before {
  background: var(--gkii-accent-text);
}

.sidebar-icon {
  align-items: center;
  color: var(--gkii-muted);
  display: inline-flex;
  flex: 0 0 1.35rem;
  font-size: 0.67rem;
  font-weight: 800;
  height: 1.35rem;
  justify-content: center;
  letter-spacing: 0;
  width: 1.35rem;
}

.sidebar-collapse-toggle {
  align-items: center;
  background: transparent;
  border: 1px solid var(--gkii-border);
  color: var(--gkii-muted);
  height: 2.25rem;
  justify-content: center;
  padding: 0;
  width: 2.25rem;
  border-radius: var(--radius-md);
}

.sidebar-collapse-toggle svg {
  height: 1.1rem;
  width: 1.1rem;
}

.sidebar-link:focus-visible,
.menu-toggle:focus-visible,
.brand-link:focus-visible {
  outline: 3px solid var(--gkii-gold-500);
  outline-offset: 3px;
}

.sidebar-footer {
  border-top: 1px solid var(--gkii-border);
  padding: 0.75rem;
}

.logout-button {
  color: var(--gkii-red-700);
  cursor: pointer;
}

.admin-sidebar.is-collapsed {
  width: 4.75rem;
}

.admin-sidebar.is-collapsed .sidebar-brand {
  justify-content: center;
  padding-inline: 0.75rem;
}

.admin-sidebar.is-collapsed .sidebar-brand-copy,
.admin-sidebar.is-collapsed .sidebar-group-label span:not(.sidebar-icon),
.admin-sidebar.is-collapsed .sidebar-link-label {
  display: none;
}

.admin-sidebar.is-collapsed .sidebar-nav {
  padding-inline: 0.65rem;
}

.admin-sidebar.is-collapsed .sidebar-link,
.admin-sidebar.is-collapsed .sidebar-group-label {
  justify-content: center;
  padding-inline: 0;
}

.admin-sidebar.is-collapsed .sidebar-child-link {
  margin-left: 0;
  width: 100%;
}

.admin-sidebar.is-collapsed .sidebar-child-link::before {
  display: none;
}

.admin-sidebar.is-collapsed .sidebar-icon {
  color: var(--gkii-text);
}

.admin-content {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
}

.admin-header {
  align-items: center;
  background: var(--gkii-surface);
  border-bottom: 1px solid var(--gkii-border);
  display: flex;
  justify-content: space-between;
  min-height: 5.5rem;
  padding: 1rem 2rem;
}

.header-label {
  color: var(--gkii-gold-500);
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.12em;
}

.admin-profile {
  align-items: center;
  display: flex;
  gap: 0.75rem;
}

.profile-initial {
  align-items: center;
  background: var(--gkii-green-100);
  border-radius: 50%;
  color: var(--gkii-green-900);
  display: inline-flex;
  font-size: 0.9rem;
  font-weight: 700;
  height: 2.75rem;
  justify-content: center;
  width: 2.75rem;
}

.admin-main {
  flex: 1;
  padding: 2rem;
}

.menu-toggle {
  align-items: center;
  background: transparent;
  border: 1px solid var(--gkii-border);
  color: var(--gkii-text);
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

@media (max-width: 991.98px) {
  .admin-sidebar {
    bottom: 0;
    left: 0;
    position: fixed;
    top: 0;
    transform: translateX(-100%);
    transition: transform 180ms ease;
    z-index: 1050;
    width: 17rem;
  }

  .admin-sidebar.is-collapsed {
    width: 17rem;
  }

  .admin-sidebar.is-open {
    transform: translateX(0);
  }

  .sidebar-backdrop {
    background: rgb(0 0 0 / 45%);
    inset: 0;
    position: fixed;
    z-index: 1040;
  }

  .admin-header {
    padding: 1rem;
  }

  .admin-main {
    padding: 1.25rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .admin-sidebar,
  .sidebar-collapse-toggle {
    transition: none;
  }
}

@media(min-width:992px){.admin-sidebar{height:100dvh;position:sticky;top:0}.admin-sidebar.is-collapsed .sidebar-brand{flex-direction:column;gap:.5rem}.admin-sidebar.is-collapsed .sidebar-footer .sidebar-link{font-size:0}.admin-sidebar.is-collapsed .sidebar-group-label{display:none}}
@media(max-width:991.98px){.admin-sidebar:not(.is-open){visibility:hidden}.admin-sidebar.is-collapsed .sidebar-brand-copy,.admin-sidebar.is-collapsed .sidebar-link-label,.admin-sidebar.is-collapsed .sidebar-group-label span:not(.sidebar-icon){display:block}.admin-sidebar.is-collapsed .sidebar-link,.admin-sidebar.is-collapsed .sidebar-group-label{justify-content:flex-start;padding-inline:.75rem}}
.admin-header .h4{font-family:var(--gkii-font-body)}
</style>
