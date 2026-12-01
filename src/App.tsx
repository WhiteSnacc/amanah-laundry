import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from './components/AppLayout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Pesanan from './pages/Pesanan'
import Keuangan from './pages/Keuangan'
import Nota from './pages/Nota'
import Beranda from './pages/Beranda'
import Status from './pages/Status'

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/masuk" replace />} />
        <Route path="/masuk" element={<Login />} />
        <Route element={<AppLayout role="k" />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/pesanan" element={<Pesanan />} />
          <Route path="/keuangan" element={<Keuangan />} />
          <Route path="/nota" element={<Nota />} />
        </Route>
        <Route element={<AppLayout role="p" />}>
          <Route path="/beranda" element={<Beranda />} />
          <Route path="/status" element={<Status />} />
          <Route path="/nota-saya" element={<Nota own />} />
        </Route>
      </Routes>
    </HashRouter>
  )
}