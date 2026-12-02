import { useState, type FormEvent } from 'react'
import { Lock } from 'lucide-react'
import type { Profil as TProfil } from '../data'
import { Field, PageHeader, PasswordInput } from '../components/ui'
import { useStore } from '../store'
import { emailValid, hpValid } from '../utils'

export default function Profil() {
  const { profil, simpanProfil, toast } = useStore()
  const [d, setD] = useState<TProfil>(profil)
  const [eD, setED] = useState<Partial<Record<keyof TProfil, string>>>({})
  const [s, setS] = useState({ lama: '', baru: '', ulang: '' })
  const [eS, setES] = useState<Partial<Record<keyof typeof s, string>>>({})

  function simpanData(e: FormEvent) {
    e.preventDefault()
    const er: typeof eD = {}
    if (d.nama.trim().length < 3) er.nama = 'Nama wajib diisi, minimal 3 huruf.'
    if (!hpValid(d.hp)) er.hp = 'Format nomor tidak valid. Contoh: 0812 3456 7890.'
    if (d.email && !emailValid(d.email)) er.email = 'Format email tidak valid. Contoh: nama@contoh.id.'
    if (d.alamat.length > 200) er.alamat = 'Alamat maksimal 200 karakter.'
    if (Object.keys(er).length) return setED(er)
    simpanProfil({ ...d, nama: d.nama.trim(), alamat: d.alamat.trim() })
    toast('Data diri tersimpan')
  }

  function simpanSandi(e: FormEvent) {
    e.preventDefault()
    const er: typeof eS = {}
    if (!s.lama) er.lama = 'Kata sandi lama wajib diisi.'
    if (s.baru.length < 8) er.baru = 'Kata sandi baru minimal 8 karakter.'
    else if (s.baru === s.lama) er.baru = 'Kata sandi baru harus berbeda dari yang lama.'
    if (s.ulang !== s.baru) er.ulang = 'Konfirmasi tidak sama dengan kata sandi baru.'
    if (Object.keys(er).length) return setES(er)
    setS({ lama: '', baru: '', ulang: '' })
    toast('Kata sandi diperbarui')
  }

  const ubahD = (k: keyof TProfil, v: string) => { setD({ ...d, [k]: v }); setED({ ...eD, [k]: undefined }) }
  const ubahS = (k: keyof typeof s, v: string) => { setS({ ...s, [k]: v }); setES({ ...eS, [k]: undefined }) }

  return (
    <>
      <PageHeader title="Profil" sub="Kelola data diri dan keamanan akun Anda." />
      <div className="g g2" style={{ alignItems: 'start' }}>
        <form className="card" onSubmit={simpanData} noValidate>
          <h2 style={{ marginBottom: 14 }}>Data diri</h2>
          <Field label="Nama lengkap" error={eD.nama}>{a => <input {...a} autoComplete="name" value={d.nama} onChange={e => ubahD('nama', e.target.value)} />}</Field>
          <Field label="Nomor telepon" error={eD.hp}>{a => <input {...a} type="tel" inputMode="tel" autoComplete="tel" value={d.hp} onChange={e => ubahD('hp', e.target.value)} />}</Field>
          <Field label="Email (opsional)" error={eD.email}>{a => <input {...a} type="email" autoComplete="email" value={d.email} onChange={e => ubahD('email', e.target.value)} />}</Field>
          <Field label="Alamat (opsional)" error={eD.alamat} area>{a => <textarea {...a} autoComplete="street-address" value={d.alamat} onChange={e => ubahD('alamat', e.target.value)} />}</Field>
          <button type="submit" className="btn pr">Simpan perubahan</button>
        </form>
        <form className="card" onSubmit={simpanSandi} noValidate>
          <h2 style={{ marginBottom: 14 }}>Ubah kata sandi</h2>
          <Field label="Kata sandi lama" icon={Lock} error={eS.lama}>
  {a => (
    <PasswordInput
      {...a}
      autoComplete="current-password"
      value={s.lama}
      onChange={e => ubahS('lama', e.target.value)}
    />
  )}
</Field>

<Field label="Kata sandi baru" icon={Lock} error={eS.baru} hint="Minimal 8 karakter.">
  {a => (
    <PasswordInput
      {...a}
      autoComplete="new-password"
      value={s.baru}
      onChange={e => ubahS('baru', e.target.value)}
    />
  )}
</Field>

<Field label="Ulangi kata sandi baru" icon={Lock} error={eS.ulang}>
  {a => (
    <PasswordInput
      {...a}
      autoComplete="new-password"
      value={s.ulang}
      onChange={e => ubahS('ulang', e.target.value)}
    />
  )}
</Field>
          <button type="submit" className="btn pr">Perbarui kata sandi</button>
        </form>
      </div>
    </>
  )
}
