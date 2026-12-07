import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ClipboardList, Receipt } from 'lucide-react'
import { Badge, DataTable, EmptyState, PageHeader, SkeletonTable, Stepper } from '../components/ui'
import { useStore } from '../store'
import { kg, posisiTahap, rupiah, satuanLabel, useLoading } from '../utils'

/** Detail pesanan untuk pelanggan: hanya baca, hanya pesanan milik pelanggan yang sedang masuk. */
export default function DetailPesananPelanggan() {
  const { id } = useParams()
  const { orders, layanan, profil } = useStore()
  const loading = useLoading()

  if (loading) return <><PageHeader title="Detail pesanan" sub="Memuat data…" /><SkeletonTable rows={6} /></>

  const o = orders.find(x => x.id === id && x.nama === profil.nama)
  if (!o) {
    return (
      <div className="card">
        <EmptyState icon={ClipboardList} title="Pesanan tidak ditemukan" text={`Nomor ${id ?? ''} tidak ada di riwayat pesanan Anda.`}>
          <Link className="btn pr" to="/status"><ArrowLeft />Kembali ke riwayat</Link>
        </EmptyState>
      </div>
    )
  }

  const l = layanan.find(x => x.nama === o.layanan)
  const { current, done } = posisiTahap(o.status)

  return (
    <>
      <PageHeader title={`Pesanan ${o.id}`} sub={`Masuk ${o.tgl} · ${o.layanan}`}>
        <Link className="btn" to="/status"><ArrowLeft />Kembali</Link>
        <Link className="btn" to={`/nota-saya?id=${o.id}`}><Receipt />Lihat nota</Link>
      </PageHeader>

      <div className="g g21">
        <div className="col">
          <div className="card">
            <div className="ch"><h2>Status pesanan</h2><Badge s={o.status} /></div>
            <Stepper current={current} done={done} />
          </div>

          <div className="card">
            <h2 style={{ marginBottom: 8 }}>Daftar item</h2>
            <DataTable
              compact
              heads={['Layanan', 'Berat', 'Tarif', 'Subtotal']}
              rows={[[o.layanan, kg(o.berat), l ? `${rupiah(l.harga)} ${satuanLabel(l)}` : '—', rupiah(o.total)]]}
              right={[3]}
            />
            <div className="tot"><div className="nr"><b>Total</b><b>{rupiah(o.total)}</b></div></div>
          </div>

          <div className="card">
            <h2 style={{ marginBottom: 8 }}>Catatan</h2>
            <p style={{ color: o.catatan ? 'var(--ink)' : 'var(--mu)' }}>{o.catatan || 'Tidak ada catatan untuk pesanan ini.'}</p>
          </div>
        </div>

        <div className="col">
          <div className="card">
            <h2 style={{ marginBottom: 6 }}>Ringkasan</h2>
            <div className="row"><span>Tanggal masuk</span><b>{o.tgl}</b></div>
            <div className="row"><span>Jadwal antar</span><b style={{ textAlign: 'right' }}>{o.jadwal ?? '—'}</b></div>
            <div className="row"><span>Estimasi selesai</span><b style={{ textAlign: 'right' }}>{o.estimasi ?? '—'}</b></div>
            <div className="row"><span>Total</span><b>{rupiah(o.total)}</b></div>
          </div>
        </div>
      </div>
    </>
  )
}
