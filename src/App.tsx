import type { ReactElement } from 'react'
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from './components/AppLayout'
import { StoreProvider } from './store'
import { getSession, type UserRole } from './services/authService'
import Login from './pages/Login'
import LupaSandi from './pages/LupaSandi'
import Depan from './pages/Depan'
import Daftar from './pages/Daftar'
import AturSandi from './pages/AturSandi'
import NotFound from './pages/NotFound'
import Dashboard from './pages/Dashboard'
import Pesanan from './pages/Pesanan'
import DetailPesanan from './pages/DetailPesanan'
import Layanan from './pages/Layanan'
import Pelanggan from './pages/Pelanggan'
import Keuangan from './pages/Keuangan'
import Laporan from './pages/Laporan'
import Nota from './pages/Nota'
import Beranda from './pages/Beranda'
import BuatPesanan from './pages/BuatPesanan'
import Status from './pages/Status'
import DetailPesananPelanggan from './pages/DetailPesananPelanggan'
import LayananPelanggan from './pages/LayananPelanggan'
import Profil from './pages/Profil'
import Chatbot from './components/Chatbot'

function RequireRole({ allowed, children }: { allowed: UserRole[]; children: ReactElement }) {
  const session = getSession()
  if (!session) return <Navigate to="/masuk" replace />
  if (!allowed.includes(session.role)) {
    return <Navigate to={session.role === 'pelanggan' ? '/beranda' : '/dashboard'} replace />
  }
  return children
}

export default function App() {
  return (
    <StoreProvider>
      <HashRouter>
        <Chatbot />
        <Routes>
          <Route path="/" element={<Depan />} />
          <Route path="/masuk" element={<Login />} />
          <Route path="/lupa-sandi" element={<LupaSandi />} />
          <Route path="/daftar" element={<Daftar />} />
          <Route path="/atur-sandi" element={<AturSandi />} />

          {/* Rute Internal: Admin & Karyawan */}
          <Route
            element={
              <RequireRole allowed={['admin', 'karyawan']}>
                <AppLayout role="k" />
              </RequireRole>
            }
          >
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/pesanan" element={<Pesanan />} />
            <Route path="/pesanan/:id" element={<DetailPesanan />} />
            <Route path="/layanan" element={<Layanan />} />
            <Route path="/pelanggan" element={<Pelanggan />} />
            <Route
              path="/keuangan"
              element={
                <RequireRole allowed={['admin']}>
                  <Keuangan />
                </RequireRole>
              }
            />
            <Route
              path="/laporan"
              element={
                <RequireRole allowed={['admin']}>
                  <Laporan />
                </RequireRole>
              }
            />
            <Route path="/nota" element={<Nota />} />
          </Route>

          {/* Rute Portal Pelanggan */}
          <Route
            element={
              <RequireRole allowed={['pelanggan']}>
                <AppLayout role="p" />
              </RequireRole>
            }
          >
            <Route path="/beranda" element={<Beranda />} />
            <Route path="/buat-pesanan" element={<BuatPesanan />} />
            <Route path="/status" element={<Status />} />
            <Route path="/status/:id" element={<DetailPesananPelanggan />} />
            <Route path="/daftar-layanan" element={<LayananPelanggan />} />
            <Route path="/nota-saya" element={<Nota own />} />
            <Route path="/profil" element={<Profil />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </HashRouter>
    </StoreProvider>
  )
}