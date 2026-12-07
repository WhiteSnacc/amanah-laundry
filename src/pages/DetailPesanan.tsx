import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ClipboardList, Phone, Receipt, Trash2 } from 'lucide-react'
import { Badge, ConfirmDialog, DataTable, EmptyState, Field, PageHeader, SkeletonTable, Stepper } from '../components/ui'
import { useStore } from '../store'
import { inisial, kg, posisiTahap, rupiah, satuanLabel, tahap, useLoading } from '../utils'

const MAKS_CATATAN = 300

export default function DetailPesanan() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { orders, pelanggan, layanan, ubahPesanan, hapusPesanan, toast } = useStore()
  const loading = useLoading()
  const [draft, setDraft] = useState<string>()
  const [hapus, setHapus] = useState(false)
  const [konfirmasiStatus, setKonfirmasiStatus] = useState(false)

  const o = orders.find(x => x.id === id)
  if (loading) return <><PageHeader title="Detail pesanan" sub="Memuat data…" /><SkeletonTable rows={6} /></>
  if (!o) {
    return (
      <div className="card">
        <EmptyState icon={ClipboardList} title="Pesanan tidak ditemukan" text={`Nomor ${id ?? ''} tidak ada di daftar pesanan.`}>
          <Link className="btn pr" to="/pesanan"><ArrowLeft />Kembali ke pesanan</Link>
        </EmptyState>
      </div>
    )
  }

  const c = pelanggan.find(x => x.nama === o.nama)
  const l = layanan.find(x => x.nama === o.layanan)
  const jumlah = orders.filter(x => x.nama === o.nama).length
  const { current, done } = posisiTahap(o.status)
  const berikut = tahap[tahap.indexOf(o.status) + 1] as (typeof tahap)[number] | undefined
  const catatan = draft ?? o.catatan ?? ''
  const err = catatan.length > MAKS_CATATAN ? `Catatan maksimal ${MAKS_CATATAN} karakter.` : undefined

  return (
    <>
      <PageHeader title={`Pesanan ${o.id}`} sub={`Masuk ${o.tgl} · ${o.layanan}`}>
        <Link className="btn" to="/pesanan"><ArrowLeft />Kembali</Link>
        <Link className="btn" to={`/nota?id=${o.id}`}><Receipt />Lihat nota</Link>
        {o.status === 'Diterima' && <button className="btn" onClick={() => setHapus(true)}><Trash2 />Hapus pesanan</button>}
      </PageHeader>

      <div className="g g21">
        <div className="col">
          <div className="card">
            <div className="ch"><h2>Status pesanan</h2><Badge s={o.status} /></div>
            <Stepper current={current} done={done} />
            {berikut && (
              <div className="acts" style={{ justifyContent: 'flex-start' }}>
                <button
  className="btn pr"
  onClick={() => setKonfirmasiStatus(true)}
>
  Ubah ke “{berikut}”
</button>
              </div>
            )}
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
            <h2 style={{ marginBottom: 12 }}>Catatan</h2>
            <Field label="Catatan pesanan" error={err} hint="Contoh: pisahkan baju putih, tanpa pewangi." area>
              {a => <textarea {...a} value={catatan} onChange={e => setDraft(e.target.value)} />}
            </Field>
            <div className="acts" style={{ justifyContent: 'flex-start', marginTop: 0 }}>
              <button className="btn pr" disabled={draft === undefined || draft === (o.catatan ?? '') || !!err}
                onClick={() => { ubahPesanan(o.id, { catatan: catatan.trim() }); setDraft(undefined); toast('Catatan tersimpan') }}>
                Simpan catatan
              </button>
            </div>
          </div>
        </div>

        <div className="col">
          <div className="card">
            <h2 style={{ marginBottom: 12 }}>Pelanggan</h2>
            <div className="who"><span className="av">{inisial(o.nama)}</span><div><b>{o.nama}</b><small style={{ display: 'block', color: 'var(--mu)' }}>Sejak {c?.bergabung ?? '—'}</small></div></div>
            <div className="row" style={{ marginTop: 8 }}><span>Telepon</span>{o.hp !== '-' ? <a href={`tel:${o.hp.replace(/\s/g, '')}`} className="id"><Phone style={{ verticalAlign: -3, marginRight: 4 }} />{o.hp}</a> : <b>—</b>}</div>
            <div className="row"><span>Alamat</span><b style={{ textAlign: 'right' }}>{c?.alamat ?? '—'}</b></div>
            <div className="row"><span>Total pesanan</span><b>{jumlah}</b></div>
            <Link className="btn" style={{ width: '100%', justifyContent: 'center', marginTop: 8 }} to={`/pesanan?cari=${encodeURIComponent(o.nama)}`}>Semua pesanan pelanggan</Link>
          </div>
          <div className="card">
            <h2 style={{ marginBottom: 6 }}>Ringkasan</h2>
            <div className="row"><span>Tanggal masuk</span><b>{o.tgl}</b></div>
            <div className="row"><span>Jadwal antar</span><b style={{ textAlign: 'right' }}>{o.jadwal ?? '—'}</b></div>
            <div className="row"><span>Estimasi selesai</span><b style={{ textAlign: 'right' }}>{o.estimasi ?? '—'}</b></div>
            <div className="row"><span>Total</span><b>{rupiah(o.total)}</b></div>
          </div>
        </div>
      </div>
      
      <ConfirmDialog
  open={konfirmasiStatus}
  title="Konfirmasi perubahan status"
  text={
    <>
      Status pesanan <b>{o.id}</b> akan diubah dari{' '}
      <b>{o.status}</b> menjadi <b>{berikut}</b>.
      <br /><br />
      Perubahan ini tidak dapat dimundurkan. Apakah Anda yakin?
    </>
  }
  confirmLabel="Ya, ubah status"
  onClose={() => setKonfirmasiStatus(false)}
  onConfirm={() => {
    if (!berikut) return

    ubahPesanan(o.id, { status: berikut })
    toast(`${o.id} kini berstatus ${berikut}`)
    setKonfirmasiStatus(false)
  }}
/>

      <ConfirmDialog
        open={hapus}
        title="Hapus pesanan?"
        text={<>Pesanan <b>{o.id}</b> atas nama {o.nama} akan dihapus dan tidak bisa dikembalikan.</>}
        onClose={() => setHapus(false)}
        onConfirm={() => { hapusPesanan(o.id); toast(`Pesanan ${o.id} dihapus`); navigate('/pesanan') }}
      />
    </>
  )
}
