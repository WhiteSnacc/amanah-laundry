import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Pencil, Phone, Users } from 'lucide-react'
import { Badge, DataTable, EmptyState, PageHeader, SkeletonTable } from '../components/ui'
import { PelangganModal } from '../components/PelangganModal'
import { useStore } from '../store'
import { inisial, kg, rupiah, useLoading } from '../utils'

export default function DetailPelanggan() {
  const { nama } = useParams()
  const navigate = useNavigate()
  const { pelanggan, orders } = useStore()
  const loading = useLoading()
  const [ubah, setUbah] = useState(false)

  const c = pelanggan.find(x => x.nama === nama)
  if (loading) return <><PageHeader title="Detail pelanggan" sub="Memuat data…" /><SkeletonTable rows={6} /></>
  if (!c) {
    return (
      <div className="card">
        <EmptyState icon={Users} title="Pelanggan tidak ditemukan" text={`Pelanggan “${nama ?? ''}” tidak ada di daftar.`}>
          <Link className="btn pr" to="/pelanggan"><ArrowLeft />Kembali ke pelanggan</Link>
        </EmptyState>
      </div>
    )
  }

  const milik = orders.filter(o => o.nama === c.nama)
  const aktif = milik.filter(o => o.status !== 'Diambil' && o.status !== 'Lunas').length

  return (
    <>
      <PageHeader title={c.nama} sub={`Pelanggan sejak ${c.bergabung}`}>
        <Link className="btn" to="/pelanggan"><ArrowLeft />Kembali</Link>
        <button className="btn pr" onClick={() => setUbah(true)}><Pencil />Ubah data</button>
      </PageHeader>

      <div className="g g21">
        <div className="col">
          <div className="card">
            <h2 style={{ marginBottom: 8 }}>Riwayat pesanan</h2>
            {milik.length === 0 ? (
              <EmptyState icon={Users} title="Belum ada pesanan" text="Pesanan pelanggan ini akan muncul di sini." />
            ) : (
              <DataTable
                compact
                heads={['No.', 'Layanan', 'Berat', 'Total', 'Status', 'Tanggal']}
                rows={milik.map(o => [
                  <Link className="id" to={`/pesanan/${o.id}`}>{o.id}</Link>,
                  o.layanan, kg(o.berat), rupiah(o.total), <Badge s={o.status} />, o.tgl,
                ])}
                right={[3]}
              />
            )}
          </div>
        </div>

        <div className="col">
          <div className="card">
            <h2 style={{ marginBottom: 12 }}>Data pelanggan</h2>
            <div className="who"><span className="av">{inisial(c.nama)}</span><div><b>{c.nama}</b><small style={{ display: 'block', color: 'var(--mu)' }}>Sejak {c.bergabung}</small></div></div>
            <div className="row" style={{ marginTop: 8 }}><span>Telepon</span>{c.hp !== '-' ? <a href={`tel:${c.hp.replace(/\s/g, '')}`} className="id"><Phone style={{ verticalAlign: -3, marginRight: 4 }} />{c.hp}</a> : <b>—</b>}</div>
            <div className="row"><span>Alamat</span><b style={{ textAlign: 'right' }}>{c.alamat !== '-' ? c.alamat : '—'}</b></div>
          </div>
          <div className="card">
            <h2 style={{ marginBottom: 6 }}>Ringkasan</h2>
            <div className="row"><span>Total pesanan</span><b>{milik.length}</b></div>
            <div className="row"><span>Pesanan berjalan</span><b>{aktif}</b></div>
            <div className="row"><span>Total belanja</span><b>{rupiah(milik.reduce((s, o) => s + o.total, 0))}</b></div>
          </div>
        </div>
      </div>

      <PelangganModal
        open={ubah}
        awal={c}
        onClose={() => setUbah(false)}
        onSimpan={baru => baru.nama !== c.nama && navigate(`/pelanggan/${encodeURIComponent(baru.nama)}`, { replace: true })}
      />
    </>
  )
}
