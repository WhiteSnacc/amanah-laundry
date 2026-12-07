import { Link } from 'react-router-dom'
import { Clock, History, PackageOpen, Receipt, ShoppingBag } from 'lucide-react'
import { Badge, EmptyState, Stepper } from '../components/ui'
import { useStore } from '../store'
import { kg, posisiTahap, rupiah, satuanLabel } from '../utils'

export default function Beranda() {
  const { orders, layanan, profil } = useStore()
  const milik = orders.filter(o => o.nama === profil.nama)
  const aktif = milik.find(o => o.status !== 'Diambil' && o.status !== 'Lunas')
  const pos = aktif && posisiTahap(aktif.status)

  return (
    <>
      <div className="card hero mb">
        <div>
          <h1>Halo, {profil.nama}</h1>
          <p>{aktif ? `Cucian Anda berstatus ${aktif.status.toLowerCase()}${aktif.estimasi ? ` dan diperkirakan siap ${aktif.estimasi}` : ''}.` : 'Belum ada cucian yang sedang diproses.'}</p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link className="btn" to="/buat-pesanan"><ShoppingBag />Buat pesanan</Link>
          {aktif && <Link className="btn" to="/status">Lacak pesanan</Link>}
        </div>
      </div>
      <div className="g g12 mb">
        <div className="card">
          {aktif && pos ? (
            <>
              <div className="ch"><h2>Pesanan aktif {aktif.id}</h2><Badge s={aktif.status} /></div>
              <p style={{ color: 'var(--mu)' }}>{aktif.layanan} · {kg(aktif.berat)}</p>
              <Stepper current={pos.current} done={pos.done} />
              <div className="row"><span>Estimasi selesai</span><b>{aktif.estimasi ?? 'Dikonfirmasi setelah cucian ditimbang'}</b></div>
            </>
          ) : (
            <EmptyState icon={PackageOpen} title="Belum ada pesanan aktif" text="Pesan laundry pertama Anda dalam satu menit, lalu pantau statusnya di sini.">
              <Link className="btn pr" to="/buat-pesanan"><ShoppingBag />Buat pesanan pertama</Link>
            </EmptyState>
          )}
        </div>
        <div className="card">
          <div className="ch"><h2>Daftar layanan</h2><Link className="btn sm" to="/daftar-layanan">Lihat detail</Link></div>
          {layanan.map(l => (
            <div className="row" key={l.id}><span style={{ color: 'var(--ink)' }}>{l.nama} <small style={{ color: 'var(--mu)' }}>{satuanLabel(l)}</small></span><b>{rupiah(l.harga)}</b></div>
          ))}
        </div>
      </div>
      <div className="g g3">
        <Link className="card" to="/nota-saya"><Receipt /><h2 style={{ marginTop: 10 }}>Nota saya</h2><p style={{ color: 'var(--mu)' }}>Lihat dan unduh nota pesanan.</p></Link>
        <Link className="card" to="/status"><History /><h2 style={{ marginTop: 10 }}>Riwayat pesanan</h2><p style={{ color: 'var(--mu)' }}>{milik.length} pesanan tercatat atas nama Anda.</p></Link>
        <div className="card"><Clock /><h2 style={{ marginTop: 10 }}>Jam buka</h2><p style={{ color: 'var(--mu)' }}>Setiap hari, 08.00–21.30 WIB.</p></div>
      </div>
    </>
  )
}
