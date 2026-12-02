import { useState, type ChangeEvent, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { slotJadwal } from '../data'
import { Field, PageHeader } from '../components/ui'
import { useStore } from '../store'
import { desimal, estimasiLabel, hariIni, hitungTotal, rupiah, satuanLabel, tglIndo } from '../utils'

export default function BuatPesanan() {
  const { layanan, profil, tambahPesanan, toast } = useStore()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const awal = layanan.find(l => l.id === params.get('layanan'))?.id ?? layanan[0]?.id ?? ''
  const [f, setF] = useState({ layanan: awal, berat: '', tanggal: '', jam: slotJadwal[0], catatan: '' })
  const [err, setErr] = useState<Partial<Record<keyof typeof f, string>>>({})
  const l = layanan.find(x => x.id === f.layanan)
  const b = desimal(f.berat)
  const total = l && b > 0 ? hitungTotal(l, b) : 0

  const ubah = (k: keyof typeof f) => (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setF({ ...f, [k]: e.target.value })
    setErr({ ...err, [k]: undefined })
  }

  function kirim(e: FormEvent) {
    e.preventDefault()
    const er: typeof err = {}
    if (!l) er.layanan = 'Pilih layanan.'
    if (!(b > 0)) er.berat = 'Isi perkiraan berat dengan angka lebih dari 0, contoh 4,5.'
    else if (b > 50) er.berat = 'Berat maksimal 50 kg per pesanan. Pisahkan jadi beberapa pesanan.'
    if (!f.tanggal) er.tanggal = 'Pilih tanggal antar.'
    else if (f.tanggal < hariIni()) er.tanggal = 'Tanggal antar tidak boleh sebelum hari ini.'
    if (f.catatan.length > 200) er.catatan = 'Catatan maksimal 200 karakter.'
    if (Object.keys(er).length || !l) return setErr(er)
    const baru = tambahPesanan({
      nama: profil.nama, hp: profil.hp, layanan: l.nama, berat: b, total,
      jadwal: `${tglIndo(f.tanggal)}, ${f.jam}`, catatan: f.catatan.trim() || undefined,
    })
    toast(`Pesanan ${baru.id} tersimpan`)
    navigate('/status')
  }

  return (
    <>
      <PageHeader title="Buat pesanan" sub="Pesan laundry dari rumah. Berat akhir ditimbang saat cucian diterima." />
      <div className="g g32">
        <form className="card" onSubmit={kirim} noValidate>
          <Field label="Layanan" error={err.layanan}>
            {a => (
              <select {...a} value={f.layanan} onChange={ubah('layanan')}>
                {layanan.map(x => <option key={x.id} value={x.id}>{x.nama} · {rupiah(x.harga)} {satuanLabel(x)}</option>)}
              </select>
            )}
          </Field>
          <Field label="Perkiraan berat (kg)" error={err.berat} hint="Perkiraan saja, tagihan mengikuti hasil timbangan.">
            {a => <input {...a} inputMode="decimal" placeholder="Contoh: 4,5" value={f.berat} onChange={ubah('berat')} />}
          </Field>
          <div className="f2">
            <Field label="Tanggal antar" error={err.tanggal} hint="Kapan Anda mengantar cucian ke toko.">
              {a => <input {...a} type="date" min={hariIni()} value={f.tanggal} onChange={ubah('tanggal')} />}
            </Field>
            <Field label="Jam antar">
              {a => <select {...a} value={f.jam} onChange={ubah('jam')}>{slotJadwal.map(s => <option key={s}>{s}</option>)}</select>}
            </Field>
          </div>
          <Field label="Catatan (opsional)" error={err.catatan} hint="Contoh: pisahkan baju putih, tanpa pewangi." area>
            {a => <textarea {...a} value={f.catatan} onChange={ubah('catatan')} />}
          </Field>
          <button type="submit" className="btn pr" style={{ width: '100%', justifyContent: 'center', height: 42 }}>Kirim pesanan</button>
        </form>
        <div className="card">
          <h2 style={{ marginBottom: 6 }}>Ringkasan</h2>
          <div className="row"><span>Layanan</span><b style={{ textAlign: 'right' }}>{l?.nama ?? '—'}</b></div>
          <div className="row"><span>Tarif</span><b>{l ? `${rupiah(l.harga)} ${satuanLabel(l)}` : '—'}</b></div>
          <div className="row"><span>Lama pengerjaan</span><b>{l ? estimasiLabel(l.jam) : '—'}</b></div>
          <div className="row"><span>Perkiraan total</span><b style={{ color: 'var(--p)', fontSize: 18 }}>{rupiah(total)}</b></div>
        </div>
      </div>
    </>
  )
}
