import { useState } from 'react'
import { Link } from 'react-router-dom'
import { PackageOpen, Search, ShoppingBag } from 'lucide-react'
import type { Status as StatusPesanan } from '../data'
import { Badge, DataTable, EmptyState, PageHeader, SkeletonTable, Stepper } from '../components/ui'
import { useStore } from '../store'
import { kg, posisiTahap, rupiah, tahap, useLoading } from '../utils'

const pilihan: ('Semua' | StatusPesanan)[] = ['Semua', ...tahap]

export default function Status() {
  const { orders, profil } = useStore()
  const loading = useLoading()
  const milik = orders.filter(o => o.nama === profil.nama)
  const [cari, setCari] = useState('')
  const [filter, setFilter] = useState<'Semua' | StatusPesanan>('Semua')

  const selected = milik[0]
  const tampil = milik.filter(o =>
    (filter === 'Semua' || o.status === filter) &&
    `${o.id} ${o.layanan}`.toLowerCase().includes(cari.toLowerCase())
  )

  if (loading) return <><PageHeader title="Status dan riwayat" sub="Memuat data…" /><SkeletonTable rows={6} /></>
  if (!selected) {
    return (
      <>
        <PageHeader title="Status dan riwayat" sub="Pantau cucian Anda dari diterima sampai diambil." />
        <div className="card">
          <EmptyState icon={PackageOpen} title="Belum ada pesanan" text="Pesanan Anda akan muncul di sini, lengkap dengan posisi cucian.">
            <Link className="btn pr" to="/buat-pesanan"><ShoppingBag />Buat pesanan pertama</Link>
          </EmptyState>
        </div>
      </>
    )
  }
  const { current, done } = posisiTahap(selected.status)

  return (
    <>
      <PageHeader title="Status dan riwayat" sub="Pantau cucian Anda dari diterima sampai diambil." />
      <div className="card mb">
        <div className="ch">
          <div>
            <h2>{selected.id} · {selected.layanan}</h2>
            <small>Masuk {selected.tgl} · {kg(selected.berat)}</small>
          </div>
          <Badge s={selected.status} />
        </div>
        <Stepper current={current} done={done} />
        <p style={{ marginTop: 12 }}><Link className="id" to={`/status/${selected.id}`}>Lihat detail pesanan</Link></p>
      </div>
      <div className="card">
        <h2 style={{ marginBottom: 4 }}>Riwayat pesanan</h2>
        <p style={{ color: 'var(--mu)', marginBottom: 12 }}>Pilih nomor pesanan untuk melihat detail, item, dan estimasi.</p>
        <div className="tools">
          <label className="in" style={{ margin: 0 }}>
            <Search />
            <input aria-label="Cari pesanan" placeholder="Cari nomor atau layanan" value={cari} onChange={e => setCari(e.target.value)} />
          </label>
          {pilihan.map(p => (
            <button key={p} className={`chip ${filter === p ? 'on' : ''}`} aria-pressed={filter === p} onClick={() => setFilter(p)}>{p}</button>
          ))}
        </div>
        {tampil.length === 0 ? (
          <EmptyState icon={Search} title="Tidak ada pesanan yang cocok" text="Coba kata kunci lain atau ubah filter status." />
        ) : (
          <DataTable
            heads={['No.', 'Layanan', 'Berat', 'Total', 'Status', 'Tanggal']}
            rows={tampil.map(o => [
              <Link className="id" to={`/status/${o.id}`} aria-label={`Lihat detail pesanan ${o.id}`}>{o.id}</Link>,
              o.layanan, kg(o.berat), rupiah(o.total), <Badge s={o.status} />, o.tgl,
            ])}
            right={[3]}
          />
        )}
      </div>
    </>
  )
}
