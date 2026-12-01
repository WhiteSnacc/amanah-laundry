import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { History, Home, LayoutDashboard, LogOut, Menu, Receipt, Shirt, Wallet } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Logo } from './ui'

type Role = 'k' | 'p' // k = karyawan, p = pelanggan

const nav: Record<Role, { to: string; label: string; icon: LucideIcon }[]> = {
  k: [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/pesanan', label: 'Pesanan', icon: Shirt },
    { to: '/keuangan', label: 'Keuangan', icon: Wallet },
    { to: '/nota', label: 'Nota', icon: Receipt },
  ],
  p: [
    { to: '/beranda', label: 'Beranda', icon: Home },
    { to: '/status', label: 'Status dan riwayat', icon: History },
    { to: '/nota-saya', label: 'Nota', icon: Receipt },
  ],
}
const user: Record<Role, string[]> = {
  k: ['AD', 'Akhmad Danil', 'Pengelola'],
  p: ['SR', 'Siti Rahma', 'Pelanggan'],
}

export default function AppLayout({ role }: { role: Role }) {
  const [open, setOpen] = useState(false)
  const [ini, nama, peran] = user[role]
  return (
    <div className="app">
      <aside className={`side ${open ? 'on' : ''}`}>
        <div className="brand"><Logo /><div><b>AMANAH</b><small>Laundry</small></div></div>
        <nav>
          {nav[role].map((n) => (
            <NavLink key={n.to} to={n.to} className={({ isActive }) => (isActive ? 'on' : '')} onClick={() => setOpen(false)}>
              <n.icon />{n.label}
            </NavLink>
          ))}
        </nav>
        <div className="me">
          <span className="av">{ini}</span>
          <div><b>{nama}</b><small>{peran}</small></div>
          <NavLink to="/masuk" aria-label="Keluar" title="Keluar"><LogOut /></NavLink>
        </div>
      </aside>
      <div className={`ov ${open ? 'on' : ''}`} onClick={() => setOpen(false)} />
      <div className="main">
        <div className="top">
          <button className="ib" onClick={() => setOpen(true)} aria-label="Menu"><Menu /></button>
          <b>AMANAH Laundry</b>
        </div>
        <main className="page"><Outlet /></main>
      </div>
    </div>
  )
}