import { useEffect, useState } from 'react'
import { Plus, RotateCcw, Search } from 'lucide-react'
import {
  getStoredOrders,
  resetDemoOrders,
  saveStoredOrders,
  type Order,
  type Status as StatusPesanan,
} from '../data'
import {
  DataTable,
  OrderModal,
  PageHeader,
  SlaBadge,
  orderCells,
  rupiah,
  type PesananBaru,
} from '../components/ui'
import { cekStatusSla } from '../utils/slaCalculator'

const tahap: StatusPesanan[] = ['Diterima', 'Diproses', 'Siap Diambil', 'Diambil']
const filter: ('Semua' | StatusPesanan)[] = ['Semua', ...tahap]

export default function Pesanan() {
  const [modal, setModal] = useState(false)
  const [daftar, setDaftar] = useState<Order[]>(() => getStoredOrders())
  const [cari, setCari] = useState('')
  const [aktif, setAktif] = useState<'Semua' | StatusPesanan>('Semua')

  useEffect(() => {
    const sync = () => setDaftar(getStoredOrders())
    window.addEventListener('amanah-data-updated', sync)
    return () => window.removeEventListener('amanah-data-updated', sync)
  }, [])

  const tampil = daftar.filter(
    (o) =>
      (aktif === 'Semua' || o.status === aktif) &&
      `${o.id} ${o.nama}`.toLowerCase().includes(cari.toLowerCase())
  )

  function ubahStatus(id: string) {
    const terbaru = daftar.map((o) => {
      if (o.id !== id) return o
      const i = tahap.indexOf(o.status)
      return i >= 0 && i < tahap.length - 1 ? { ...o, status: tahap[i + 1] } : o
    })
    setDaftar(terbaru)
    saveStoredOrders(terbaru)
  }

  function tambah(p: PesananBaru) {
    const terakhir = Math.max(0, ...daftar.map((o) => parseInt(o.id.replace(/\D/g, ''), 10)))
    const baru: Order = {
      id: `AL-${String(terakhir + 1).padStart(4, '0')}`,
      nama: p.nama,
      layanan: p.layanan,
      berat: `${String(p.berat).replace('.', ',')} kg`,
      total: rupiah(p.total),
      status: 'Diterima',
      tgl: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }),
      estimasiSelesai: p.estimasiSelesai,
      deadlineIso: p.deadlineIso,
      catatanSla: p.catatanSla,
    }
    const terbaru = [baru, ...daftar]
    setDaftar(terbaru)
    saveStoredOrders(terbaru)
    setModal(false)
  }

  function handleReset() {
    const awal = resetDemoOrders()
    setDaftar(awal)
  }

  return (
    <>
      <PageHeader title="Pesanan laundry" sub="Kelola seluruh pesanan masuk, pantau target SLA, dan perbarui statusnya.">
        <button className="btn" onClick={handleReset} title="Kembalikan data contoh awal">
          <RotateCcw size={16} />Reset demo
        </button>
        <button className="btn pr" onClick={() => setModal(true)}><Plus />Pesanan baru</button>
      </PageHeader>
      <div className="tools">
        <label className="in" style={{ margin: 0 }}>
          <Search />
          <input placeholder="Cari nama atau nomor nota" value={cari} onChange={(e) => setCari(e.target.value)} />
        </label>
        {filter.map((f) => (
          <button key={f} className={`chip ${aktif === f ? 'on' : ''}`} onClick={() => setAktif(f)}>{f}</button>
        ))}
      </div>
      <div className="card" style={{ padding: 8 }}>
        {tampil.length === 0 ? (
          <p style={{ color: 'var(--mu)', padding: 16 }}>Tidak ada pesanan yang cocok.</p>
        ) : (
          <DataTable
            heads={['No.', 'Pelanggan', 'Layanan', 'Berat', 'Total', 'Status', 'Target Selesai', 'Prioritas SLA', '']}
            rows={tampil.map((o) => {
              const i = tahap.indexOf(o.status)
              const bisa = i >= 0 && i < tahap.length - 1
              const sla = cekStatusSla(o)
              return [
                ...orderCells(o),
                <div>
                  <div style={{ fontWeight: 500 }}>{o.estimasiSelesai ?? o.tgl}</div>
                  {o.catatanSla && (
                    <small style={{ color: 'var(--mu)', fontSize: 11 }}>{o.catatanSla}</small>
                  )}
                </div>,
                <SlaBadge status={sla.status} keterangan={sla.keterangan} />,
                <button className="btn" style={{ padding: '5px 10px' }} disabled={!bisa} onClick={() => ubahStatus(o.id)}>
                  {bisa ? 'Ubah status' : 'Selesai'}
                </button>,
              ]
            })}
            right={[4]}
          />
        )}
      </div>
      <OrderModal open={modal} onClose={() => setModal(false)} onSave={tambah} />
    </>
  )
}