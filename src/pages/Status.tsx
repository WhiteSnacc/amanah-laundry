import { useState } from 'react'
import { orders, type Status as StatusPesanan } from '../data'
import { Badge, DataTable, PageHeader, Stepper } from '../components/ui'

const tahap: StatusPesanan[] = ['Diterima', 'Diproses', 'Siap Diambil', 'Diambil']
const pilihan: ('Semua' | StatusPesanan)[] = ['Semua', ...tahap]

export default function Status() {
  const [selectedId, setSelectedId] = useState(orders[0].id)
  const [cari, setCari] = useState('')
  const [filter, setFilter] = useState<'Semua' | StatusPesanan>('Semua')

  const selected = orders.find(o => o.id === selectedId) ?? orders[0]
  const idx = tahap.indexOf(selected.status)

  const tampil = orders.filter(o =>
    (filter === 'Semua' || o.status === filter) &&
    `${o.id} ${o.layanan}`.toLowerCase().includes(cari.toLowerCase())
  )

  return (
    <>
      <PageHeader title="Status dan riwayat" sub="Pantau cucian Anda dari diterima sampai diambil." />
      <div className="card mb">
        <div className="ch">
          <div>
            <h2>{selected.id} · {selected.layanan}</h2>
            <small>Masuk {selected.tgl} · {selected.berat}</small>
          </div>
          <Badge s={selected.status} />
        </div>
        <Stepper current={Math.max(idx, 0)} />
      </div>
      <div className="card">
        <h2 style={{ marginBottom: 8 }}>Riwayat pesanan</h2>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
          <input
            placeholder="Cari nomor atau layanan..."
            value={cari}
            onChange={e => setCari(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #ddd' }}
          />
          {pilihan.map(p => (
            <button key={p} className={`btn ${filter === p ? 'pr' : ''}`} onClick={() => setFilter(p)}>
              {p}
            </button>
          ))}
        </div>
        {tampil.length === 0 ? (
          <p style={{ color: 'var(--mu)' }}>Tidak ada pesanan yang cocok.</p>
        ) : (
          <DataTable
            heads={['No.', 'Layanan', 'Berat', 'Total', 'Status', 'Tanggal']}
            rows={tampil.map(o => [
              <span className="id" style={{ cursor: 'pointer' }} onClick={() => setSelectedId(o.id)}>{o.id}</span>,
              o.layanan,
              o.berat,
              o.total,
              <Badge s={o.status} />,
              o.tgl,
            ])}
            right={[3]}
          />
        )}
      </div>
    </>
  )
}