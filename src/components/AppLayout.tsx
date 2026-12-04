import { useEffect, useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { FileText, History, Home, LayoutDashboard, LogOut, Menu, Receipt, Shirt, ShoppingBag, Tag, User, Users, Wallet } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Logo } from './ui'
import { useStore } from '../store'
import { inisial } from '../utils'
import { getSession, logoutAkun } from '../services/authService'

type Role = 'k' | 'p' // k = karyawan/admin, p = pelanggan

const nav: Record<Role, { to: string; label: string; icon: LucideIcon; adminOnly?: boolean }[]> = {
  k: [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/pesanan', label: 'Pesanan', icon: Shirt },
    { to: '/layanan', label: 'Layanan dan harga', icon: Tag },
    { to: '/pelanggan', label: 'Pelanggan', icon: Users },
    { to: '/keuangan', label: 'Keuangan', icon: Wallet, adminOnly: true },
    { to: '/laporan', label: 'Laporan', icon: FileText, adminOnly: true },
    { to: '/nota', label: 'Nota', icon: Receipt },
  ],
  p: [
    { to: '/beranda', label: 'Beranda', icon: Home },
    { to: '/buat-pesanan', label: 'Buat pesanan', icon: ShoppingBag },
    { to: '/status', label: 'Status dan riwayat', icon: History },
    { to: '/daftar-layanan', label: 'Layanan dan harga', icon: Tag },
    { to: '/nota-saya', label: 'Nota', icon: Receipt },
    { to: '/profil', label: 'Profil', icon: User },
  ],
}

export default function AppLayout({ role }: { role: Role }) {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const session = getSession()

  async function handleKeluar() {
    const yakin = window.confirm('Apakah Anda yakin ingin keluar dari AMANAH Laundry?')
    if (yakin) {
      await logoutAkun()
      navigate('/masuk')
    }
  }

  const { profil } = useStore()
  const nama = session?.nama || (role === 'k' ? 'Akhmad Danil' : profil.nama)
  const peran =
    session?.role === 'admin'
      ? 'Admin'
      : session?.role === 'karyawan'
        ? 'Karyawan'
        : role === 'k'
          ? 'Pengelola'
          : 'Pelanggan'

  // Filter menu: karyawan biasa tidak melihat menu khusus adminOnly (Keuangan & Laporan)
  const menuTampil = nav[role].filter(item => {
    if (item.adminOnly && session?.role !== 'admin') return false
    return true
  })

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <div className="app">
      <aside className={`side ${open ? 'on' : ''}`}>
        <div className="brand"><Logo /><div><b>AMANAH</b><small>Laundry</small></div></div>
        <nav aria-label="Menu utama">
          {menuTampil.map((n) => (
            <NavLink key={n.to} to={n.to} className={({ isActive }) => (isActive ? 'on' : '')} onClick={() => setOpen(false)}>
              <n.icon />{n.label}
            </NavLink>
          ))}
        </nav>
        <div className="me">
          <span className="av">{inisial(nama)}</span>
          <div><b>{nama}</b><small>{peran}</small></div>
          <button
            type="button"
            onClick={handleKeluar}
            aria-label="Keluar"
            title="Keluar"
            className="logout-btn"
          >
            <LogOut />
          </button>
        </div>
      </aside>
      <div className={`ov ${open ? 'on' : ''}`} onClick={() => setOpen(false)} />
      <div className="main">
        <div className="top">
          <button className="ib" onClick={() => setOpen(true)} aria-label="Menu" aria-expanded={open}><Menu /></button>
          <b>AMANAH Laundry</b>
        </div>
        <main className="page"><Outlet /></main>
      </div>
    </div>
  )
}