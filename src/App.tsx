import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from './components/AppLayout'
import { StoreProvider } from './store'
import Login from './pages/Login'
import LupaSandi from './pages/LupaSandi'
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
import LayananPelanggan from './pages/LayananPelanggan'
import Profil from './pages/Profil'

export default function App() {
  return (
    <StoreProvider>
      <HashRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/masuk" replace />} />
          <Route path="/masuk" element={<Login />} />
          <Route path="/lupa-sandi" element={<LupaSandi />} />
          <Route element={<AppLayout role="k" />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/pesanan" element={<Pesanan />} />
            <Route path="/pesanan/:id" element={<DetailPesanan />} />
            <Route path="/layanan" element={<Layanan />} />
            <Route path="/pelanggan" element={<Pelanggan />} />
            <Route path="/keuangan" element={<Keuangan />} />
            <Route path="/laporan" element={<Laporan />} />
            <Route path="/nota" element={<Nota />} />
          </Route>
          <Route element={<AppLayout role="p" />}>
            <Route path="/beranda" element={<Beranda />} />
            <Route path="/buat-pesanan" element={<BuatPesanan />} />
            <Route path="/status" element={<Status />} />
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
