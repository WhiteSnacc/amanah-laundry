import { useState, type FormEvent } from 'react'
import { Plus, Tag } from 'lucide-react'
import type { Layanan as TLayanan } from '../data'
import { ConfirmDialog, DataTable, EmptyState, Field, Modal, PageHeader, SkeletonTable } from '../components/ui'
import { useStore } from '../store'
import { BERAT_PAKET, bulat, estimasiLabel, rupiah, satuanLabel, useLoading } from '../utils'

export default function Layanan() {
  const { layanan, hapusLayanan, toast } = useStore()
  const loading = useLoading()
  const [form, setForm] = useState<{ item?: TLayanan } | null>(null)
  const [hapus, setHapus] = useState<TLayanan | null>(null)

  return (
    <>
      <PageHeader title="Layanan dan harga" sub="Daftar layanan yang dipakai saat membuat pesanan dan tampil ke pelanggan.">
        <button className="btn pr" onClick={() => setForm({})}><Plus />Tambah layanan</button>
      </PageHeader>
      {loading ? <SkeletonTable /> : (
        <div className="card" style={{ padding: 8 }}>
          {layanan.length === 0 ? (
            <EmptyState icon={Tag} title="Belum ada layanan" text="Tambahkan layanan agar bisa dipilih saat membuat pesanan.">
              <button className="btn pr" onClick={() => setForm({})}><Plus />Tambah layanan</button>
            </EmptyState>
          ) : (
            <DataTable
              heads={['Layanan', 'Satuan', 'Harga', 'Estimasi selesai', 'Aksi']}
              rows={layanan.map(l => [
                <b>{l.nama}</b>,
                l.satuan === 'paket' ? `Paket ${BERAT_PAKET} kg` : 'Per kg',
                rupiah(l.harga),
                estimasiLabel(l.jam),
                <span style={{ display: 'flex', gap: 8 }}>
                  <button className="btn sm" onClick={() => setForm({ item: l })}>Ubah</button>
                  <button className="btn sm" onClick={() => setHapus(l)}>Hapus</button>
                </span>,
              ])}
              right={[2]}
            />
          )}
        </div>
      )}
      <LayananModal open={form !== null} item={form?.item} onClose={() => setForm(null)} />
      <ConfirmDialog
        open={hapus !== null}
        title="Hapus layanan?"
        text={<>Layanan <b>{hapus?.nama}</b> tidak akan bisa dipilih lagi untuk pesanan baru. Pesanan lama tidak berubah.</>}
        onClose={() => setHapus(null)}
        onConfirm={() => { if (hapus) { hapusLayanan(hapus.id); toast(`Layanan ${hapus.nama} dihapus`) } setHapus(null) }}
      />
    </>
  )
}

const LayananModal = ({ open, item, onClose }: { open: boolean; item?: TLayanan; onClose: () => void }) => (
  <Modal open={open} title={item ? 'Ubah layanan' : 'Tambah layanan'} onClose={onClose}><LayananForm item={item} onClose={onClose} /></Modal>
)

function LayananForm({ item, onClose }: { item?: TLayanan; onClose: () => void }) {
  const { layanan, simpanLayanan, toast } = useStore()
  const [f, setF] = useState({
    nama: item?.nama ?? '',
    satuan: item?.satuan ?? 'kg',
    harga: item ? String(item.harga) : '',
    jam: item ? String(item.jam) : '',
  })
  const [err, setErr] = useState<Partial<Record<keyof typeof f, string>>>({})
  const set = (k: keyof typeof f, v: string) => { setF({ ...f, [k]: v }); setErr({ ...err, [k]: undefined }) }

  function simpan(e: FormEvent) {
    e.preventDefault()
    const er: typeof err = {}
    const nama = f.nama.trim()
    const harga = bulat(f.harga)
    const jam = bulat(f.jam)
    if (nama.length < 3) er.nama = 'Nama layanan wajib diisi, minimal 3 huruf.'
    else if (layanan.some(l => l.id !== item?.id && l.nama.toLowerCase() === nama.toLowerCase())) er.nama = 'Nama layanan sudah dipakai.'
    if (!(harga > 0)) er.harga = 'Harga harus berupa angka lebih dari 0, contoh 15000.'
    else if (harga > 1000000) er.harga = 'Harga maksimal Rp1.000.000.'
    if (!(jam >= 1) || jam > 168) er.jam = 'Isi estimasi 1–168 jam, contoh 24.'
    if (Object.keys(er).length) return setErr(er)
    simpanLayanan({ id: item?.id, nama, satuan: f.satuan as TLayanan['satuan'], harga, jam })
    toast(item ? 'Layanan diperbarui' : 'Layanan ditambahkan')
    onClose()
  }

  return (
    <form onSubmit={simpan} noValidate>
      <Field label="Nama layanan" error={err.nama}>
        {a => <input {...a} placeholder="Contoh: Cuci Bed Cover" value={f.nama} onChange={e => set('nama', e.target.value)} />}
      </Field>
      <div className="f2">
        <Field label="Satuan harga">
          {a => (
            <select {...a} value={f.satuan} onChange={e => set('satuan', e.target.value)}>
              <option value="kg">Per kg</option>
              <option value="paket">Paket {BERAT_PAKET} kg</option>
            </select>
          )}
        </Field>
        <Field label="Harga (Rp)" error={err.harga}>
          {a => <input {...a} inputMode="numeric" placeholder="15000" value={f.harga} onChange={e => set('harga', e.target.value)} />}
        </Field>
      </div>
      <Field label="Estimasi selesai (jam)" error={err.jam} hint="24 jam = 1 hari.">
        {a => <input {...a} inputMode="numeric" placeholder="24" value={f.jam} onChange={e => set('jam', e.target.value)} />}
      </Field>
      {bulat(f.harga) > 0 && <div className="row"><span>Tampil ke pelanggan</span><b>{rupiah(bulat(f.harga))} {satuanLabel({ satuan: f.satuan as TLayanan['satuan'] })}</b></div>}
      <div className="acts">
        <button type="button" className="btn" onClick={onClose}>Batal</button>
        <button type="submit" className="btn pr">Simpan layanan</button>
      </div>
    </form>
  )
}
