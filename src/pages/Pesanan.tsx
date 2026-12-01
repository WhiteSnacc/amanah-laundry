import { useState } from 'react'
import { Plus, Search } from 'lucide-react'
import { orders as dataAwal, type Order, type Status as StatusPesanan } from '../data'
import { DataTable, OrderModal, PageHeader, orderCells, rupiah, type PesananBaru } from '../components/ui'

const tahap: StatusPesanan[] = ['Diterima', 'Diproses', 'Siap Diambil', 'Diambil']
const filter: ('Semua' | StatusPesanan)[] = ['Semua', ...tahap]

export default function Pesanan() {
  const [modal, setModal] = useState(false)
  const [daftar, setDaftar] = useState(dataAwal)
  const [cari, setCari] = useState('')
  const [aktif, setAktif] = useState<'Semua' | StatusPesanan>('Semua')

  const tampil = daftar.filter(o =>
    (aktif === 'Semua' || o.status === aktif) &&
    `${o.id} ${o.nama}`.toLowerCase().includes(cari.toLowerCase())
  )

  function ubahStatus(id: string) {
    setDaftar(daftar.map(o => {
      if (o.id !== id) return o
      const i = tahap.indexOf(o.status)
      return i >= 0 && i < tahap.length - 1 ? { ...o, status: tahap[i + 1] } : o
    }))
  }

  function tambah(p: PesananBaru) {
    const terakhir = Math.max(0, ...daftar.map(o => parseInt(o.id.replace(/\D/g, ''), 10)))
    const baru: Order = {
      id: `AL-${String(terakhir + 1).padStart(4, '0')}`,
      nama: p.nama,
      layanan: p.layanan,
      berat: `${String(p.berat).replace('.', ',')} kg`,
      total: rupiah(p.total),
      status: 'Diterima',
      tgl: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }),
    }
    setDaftar([baru, ...daftar])
    setModal(false)
  }

  return (
    <>
      <PageHeader title="Pesanan laundry" sub="Kelola seluruh pesanan masuk dan perbarui statusnya.">
        <button className="btn pr" onClick={() => setModal(true)}><Plus />Pesanan baru</button>
      </PageHeader>
      <div className="tools">
        <label className="in" style={{ margin: 0 }}>
          <Search />
          <input placeholder="Cari nama atau nomor nota" value={cari} onChange={e => setCari(e.target.value)} />
        </label>
        {filter.map(f => (
          <button key={f} className={`chip ${aktif === f ? 'on' : ''}`} onClick={() => setAktif(f)}>{f}</button>
        ))}
      </div>
      <div className="card" style={{ padding: 8 }}>
        {tampil.length === 0 ? (
          <p style={{ color: 'var(--mu)', padding: 16 }}>Tidak ada pesanan yang cocok.</p>
        ) : (
          <DataTable
            heads={['No.', 'Pelanggan', 'Layanan', 'Berat', 'Total', 'Status', 'Masuk', '']}
            rows={tampil.map(o => {
              const i = tahap.indexOf(o.status)
              const bisa = i >= 0 && i < tahap.length - 1
              return [
                ...orderCells(o),
                o.tgl,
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