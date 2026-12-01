import { Link } from 'react-router-dom'
import { Clock, History, Receipt } from 'lucide-react'
import { layanan } from '../data'
import { Badge, Stepper } from '../components/ui'

export default function Beranda() {
  return (
    <>
      <div className="card hero mb">
        <div><h1>Halo, Siti Rahma</h1><p>Cucian Anda sedang diproses dan diperkirakan siap 2 Desember.</p></div>
        <Link className="btn" to="/status">Lacak pesanan</Link>
      </div>
      <div className="g g12 mb">
        <div className="card">
          <div className="ch"><h2>Pesanan aktif AL-0412</h2><Badge s="Diproses" /></div>
          <p style={{ color: 'var(--mu)' }}>Cuci Kering Lipat · 4,5 kg</p>
          <Stepper current={1} />
          <div className="row"><span>Estimasi selesai</span><b>2 Des 2026, 17.00</b></div>
        </div>
        <div className="card">
          <h2 style={{ marginBottom: 6 }}>Daftar layanan</h2>
          {layanan.map(([nama, harga]) => (
            <div className="row" key={nama}><span style={{ color: 'var(--ink)' }}>{nama}</span><b>{harga}</b></div>
          ))}
        </div>
      </div>
      <div className="g g3">
        <Link className="card" to="/nota-saya"><Receipt /><h2 style={{ marginTop: 10 }}>Nota saya</h2><p style={{ color: 'var(--mu)' }}>Lihat dan unduh nota pesanan.</p></Link>
        <Link className="card" to="/status"><History /><h2 style={{ marginTop: 10 }}>Riwayat pesanan</h2><p style={{ color: 'var(--mu)' }}>12 pesanan sejak Januari 2026.</p></Link>
        <div className="card"><Clock /><h2 style={{ marginTop: 10 }}>Jam buka</h2><p style={{ color: 'var(--mu)' }}>Setiap hari, 08.00–21.30 WIB.</p></div>
      </div>
    </>
  )
}