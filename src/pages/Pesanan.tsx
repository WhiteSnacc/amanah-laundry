import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ClipboardList, Plus, Search } from 'lucide-react'
import type { Status } from '../data'
import { ConfirmDialog, DataTable, EmptyState, OrderModal, PageHeader, Pagination, SkeletonTable, orderCells } from '../components/ui'
import { useStore } from '../store'
import { tahap, useLoading } from '../utils'

const filter: ('Semua' | Status)[] = ['Semua', ...tahap]
const UKURAN = 5

export default function Pesanan() {
  const { orders, ubahPesanan, toast } = useStore()
  const [params] = useSearchParams()
  const loading = useLoading()
  const [modal, setModal] = useState(false)
  const [cari, setCari] = useState(params.get('cari') ?? '')
  const [aktif, setAktif] = useState<'Semua' | Status>('Semua')
  const [hal, setHal] = useState(1)
  const [konfirmasi, setKonfirmasi] = useState<{
  id: string
  status: Status
  berikut: Status
} | null>(null)

  const tampil = orders.filter(o =>
    (aktif === 'Semua' || o.status === aktif) &&
    `${o.id} ${o.nama}`.toLowerCase().includes(cari.toLowerCase())
  )
  const halaman = Math.min(hal, Math.max(1, Math.ceil(tampil.length / UKURAN)))
  const baris = tampil.slice((halaman - 1) * UKURAN, halaman * UKURAN)

  function ubahStatus(id: string, status: Status) {
  const berikut = tahap[tahap.indexOf(status) + 1]

  if (!berikut) return

  setKonfirmasi({ id, status, berikut })
}

  return (
    <>
      <PageHeader title="Pesanan laundry" sub="Kelola seluruh pesanan masuk dan perbarui statusnya.">
        <button className="btn pr" onClick={() => setModal(true)}><Plus />Pesanan baru</button>
      </PageHeader>
      <div className="tools">
        <label className="in" style={{ margin: 0 }}>
          <Search />
          <input aria-label="Cari pesanan" placeholder="Cari nama atau nomor nota" value={cari} onChange={e => { setCari(e.target.value); setHal(1) }} />
        </label>
        {filter.map(f => (
          <button key={f} className={`chip ${aktif === f ? 'on' : ''}`} aria-pressed={aktif === f} onClick={() => { setAktif(f); setHal(1) }}>{f}</button>
        ))}
      </div>
      {loading ? <SkeletonTable /> : (
        <div className="card" style={{ padding: 8 }}>
          {orders.length === 0 ? (
            <EmptyState icon={ClipboardList} title="Belum ada pesanan" text="Pesanan yang masuk akan muncul di sini. Catat pesanan pertama untuk memulai.">
              <button className="btn pr" onClick={() => setModal(true)}><Plus />Buat pesanan pertama</button>
            </EmptyState>
          ) : tampil.length === 0 ? (
            <EmptyState icon={Search} title="Tidak ada pesanan yang cocok" text="Coba kata kunci lain atau ubah filter status." />
          ) : (
            <>
              <DataTable
                heads={['No.', 'Pelanggan', 'Layanan', 'Berat', 'Total', 'Status', 'Masuk', 'Aksi']}
                rows={baris.map(o => {
                  const bisa = tahap.indexOf(o.status) >= 0 && tahap.indexOf(o.status) < tahap.length - 1
                  return [
                    ...orderCells(o),
                    o.tgl,
                    <button className="btn sm" disabled={!bisa} onClick={() => ubahStatus(o.id, o.status)}>{bisa ? 'Ubah status' : 'Selesai'}</button>,
                  ]
                })}
                right={[4]}
              />
              <Pagination page={halaman} total={tampil.length} size={UKURAN} onChange={setHal} />
            </>
          )}
        </div>
      )}
      <OrderModal open={modal} onClose={() => setModal(false)} />
        <ConfirmDialog
  open={!!konfirmasi}
  title="Konfirmasi perubahan status"
  text={
    <>
      Status pesanan <b>{konfirmasi?.id}</b> akan diubah dari{' '}
      <b>{konfirmasi?.status}</b> menjadi{' '}
      <b>{konfirmasi?.berikut}</b>.
      <br /><br />
      Perubahan ini tidak dapat dimundurkan. Apakah Anda yakin?
    </>
  }
  confirmLabel="Ya, ubah status"
  onClose={() => setKonfirmasi(null)}
  onConfirm={() => {
    if (!konfirmasi) return

    ubahPesanan(konfirmasi.id, { status: konfirmasi.berikut })
    toast(`${konfirmasi.id} kini berstatus ${konfirmasi.berikut}`)
    setKonfirmasi(null)
  }}
/>
    </>
  )
}
