import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Lock, Phone, User } from 'lucide-react'
import { AuthLayout, Field, PasswordInput } from '../components/ui'
import { hpValid } from '../utils'

export default function Login() {
  const navigate = useNavigate()
  const [karyawan, setKaryawan] = useState(true)
  const [identitas, setIdentitas] = useState('')
  const [sandi, setSandi] = useState('')
  const [err, setErr] = useState<{ identitas?: string; sandi?: string }>({})

  function gantiTab(k: boolean) {
    setKaryawan(k)
    setIdentitas('')
    setSandi('')
    setErr({})
  }

  function masuk(e: FormEvent) {
    e.preventDefault()
    const er: typeof err = {}
    if (!identitas.trim()) er.identitas = `${karyawan ? 'Nama pengguna' : 'Nomor telepon'} wajib diisi.`
    else if (!karyawan && !hpValid(identitas)) er.identitas = 'Format nomor tidak valid. Contoh: 0812 3456 7890.'
    if (!sandi) er.sandi = 'Kata sandi wajib diisi.'
    if (Object.keys(er).length) return setErr(er)
    navigate(karyawan ? '/dashboard' : '/beranda')
  }

  return (
    <AuthLayout>
      <form className="fb" onSubmit={masuk} noValidate>
        <h1>Selamat datang</h1>
        <p>Masuk untuk melanjutkan ke akun Anda.</p>
        <div className="tabs" role="group" aria-label="Jenis akun">
          <button type="button" className={karyawan ? 'on' : ''} aria-pressed={karyawan} onClick={() => gantiTab(true)}>Karyawan</button>
          <button type="button" className={karyawan ? '' : 'on'} aria-pressed={!karyawan} onClick={() => gantiTab(false)}>Pelanggan</button>
        </div>
        <Field label={karyawan ? 'Nama pengguna' : 'Nomor telepon'} icon={karyawan ? User : Phone} error={err.identitas}>
          {a => (
            <input {...a} type={karyawan ? 'text' : 'tel'} inputMode={karyawan ? 'text' : 'tel'} autoComplete="username"
              placeholder={karyawan ? 'Contoh: akhmad.danil' : 'Contoh: 0812 3456 7890'}
              value={identitas} onChange={e => { setIdentitas(e.target.value); setErr({ ...err, identitas: undefined }) }} />
          )}
        </Field>
        <Field label="Kata sandi" icon={Lock} error={err.sandi}>
  {a => (
    <PasswordInput
      {...a}
      autoComplete="current-password"
      value={sandi}
      onChange={e => {
        setSandi(e.target.value)
        setErr({ ...err, sandi: undefined })
      }}
    />
  )}
</Field>
        <p style={{ textAlign: 'right', margin: '-6px 0 14px' }}><Link className="id" to="/lupa-sandi">Lupa kata sandi?</Link></p>
        <button type="submit" className="btn pr" style={{ width: '100%', justifyContent: 'center', height: 42 }}>Masuk</button>
        <p style={{ textAlign: 'center', color: 'var(--mu)', fontSize: 12.5, marginTop: 16 }}>
          Data Anda hanya dapat diakses oleh karyawan dan pelanggan terdaftar.
        </p>
        <p style={{ textAlign: 'center', fontSize: 13.5, marginTop: 8 }}>
          Belum punya akun? <Link className="id" to="/daftar">Daftar</Link>
        </p>
      </form>
    </AuthLayout>
  )
}
