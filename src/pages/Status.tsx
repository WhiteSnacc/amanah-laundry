import { useEffect, useState } from 'react'
import { Clock } from 'lucide-react'
import { getStoredOrders, type Order, type Status as StatusPesanan } from '../data'
import { Badge, DataTable, PageHeader, SlaBadge, Stepper } from '../components/ui'
import { cekStatusSla } from '../utils/slaCalculator'

const tahap: StatusPesanan[] = ['Diterima', 'Diproses', 'Siap Diambil', 'Diambil']
const pilihan: ('Semua' | StatusPesanan)[] = ['Semua', ...tahap]

export default function Status() {
  const [daftar, setDaftar] = useState<Order[]>(() => getStoredOrders())
  const [selectedId, setSelectedId] = useState(() => getStoredOrders()[0]?.id ?? 'AL-0412')
  const [cari, setCari] = useState('')
  const [filter, setFilter] = useState<'Semua' | StatusPesanan>('Semua')

  useEffect(() => {
    const sync = () => setDaftar(getStoredOrders())
    window.addEventListener('amanah-data-updated', sync)
    return () => window.removeEventListener('amanah-data-updated', sync)
  }, [])

  const selected = daftar.find((o) => o.id === selectedId) ?? daftar[0]
  const idx = tahap.indexOf(selected.status)
  const selectedSla = cekStatusSla(selected)

  const tampil = daftar.filter(
    (o) =>
      (filter === 'Semua' || o.status === filter) &&
      `${o.id} ${o.nama} ${o.layanan}`.toLowerCase().includes(cari.toLowerCase())
  )

  return (
    <>
      <PageHeader title="Status dan riwayat" sub="Pantau progres cucian dan estimasi waktu selesai secara real-time." />
      <div className="card mb">
        <div className="ch">
          <div>
            <h2>{selected.id} · {selected.nama} ({selected.layanan})</h2>
            <small>
              Masuk {selected.tgl} · {selected.berat}
              {selected.estimasiSelesai ? ` · Target selesai: ${selected.estimasiSelesai}` : ''}
            </small>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <SlaBadge status={selectedSla.status} keterangan={selectedSla.keterangan} />
            <Badge s={selected.status} />
          </div>
        </div>
        {selected.catatanSla && (
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 12,
              color: 'var(--mu)',
              background: '#f9fafb',
              padding: '6px 10px',
              borderRadius: 8,
              marginBottom: 14,
            }}
          >
            <Clock size={14} />
            <span>Info jadwal SLA: <b>{selected.catatanSla}</b></span>
          </div>
        )}
        <Stepper current={Math.max(idx, 0)} />
      </div>
      <div className="card">
        <h2 style={{ marginBottom: 8 }}>Riwayat pesanan</h2>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
          <input
            placeholder="Cari nomor, nama, atau layanan..."
            value={cari}
            onChange={(e) => setCari(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #ddd' }}
          />
          {pilihan.map((p) => (
            <button key={p} className={`btn ${filter === p ? 'pr' : ''}`} onClick={() => setFilter(p)}>
              {p}
            </button>
          ))}
        </div>
        {tampil.length === 0 ? (
          <p style={{ color: 'var(--mu)' }}>Tidak ada pesanan yang cocok.</p>
        ) : (
          <DataTable
            heads={['No.', 'Pelanggan', 'Layanan', 'Berat', 'Target Selesai', 'SLA', 'Status']}
            rows={tampil.map((o) => {
              const sla = cekStatusSla(o)
              return [
                <span className="id" style={{ cursor: 'pointer' }} onClick={() => setSelectedId(o.id)}>{o.id}</span>,
                o.nama,
                o.layanan,
                o.berat,
                o.estimasiSelesai ?? o.tgl,
                <SlaBadge status={sla.status} keterangan={sla.keterangan} />,
                <Badge s={o.status} />,
              ]
            })}
          />
        )}
      </div>
    </>
  )
}