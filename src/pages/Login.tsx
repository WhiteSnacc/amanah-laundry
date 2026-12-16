import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Lock, Phone, User } from 'lucide-react'
import { AuthLayout, Field, PasswordInput } from '../components/ui'
import { hpValid } from '../utils'
import { loginAkun } from '../services/authService'
import { useStore } from '../store'

export default function Login() {
  const navigate = useNavigate()
  const { sinkronProfilSesi } = useStore()
  const [karyawan, setKaryawan] = useState(true)
  const [identitas, setIdentitas] = useState('')
  const [sandi, setSandi] = useState('')
  const [loading, setLoading] = useState(false)
  const [err, setErr] = useState<{ identitas?: string; sandi?: string; auth?: string }>({})

  function gantiTab(k: boolean) {
    setKaryawan(k)
    setIdentitas('')
    setSandi('')
    setErr({})
  }

  async function masuk(e: FormEvent) {
    e.preventDefault()
    const er: typeof err = {}
    if (!identitas.trim()) er.identitas = `${karyawan ? 'Nama pengguna' : 'Nomor telepon'} wajib diisi.`
    else if (!karyawan && !hpValid(identitas)) er.identitas = 'Format nomor tidak valid. Contoh: 0812 3456 7890.'
    if (!sandi) er.sandi = 'Kata sandi wajib diisi.'
    if (Object.keys(er).length) return setErr(er)

    setLoading(true)
    setErr({})
    try {
      const session = await loginAkun(identitas, sandi, karyawan)
      sinkronProfilSesi()
      navigate(session.role === 'pelanggan' ? '/beranda' : '/dashboard')
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Gagal masuk. Periksa kembali data Anda.'
      setErr({ auth: msg })
    } finally {
      setLoading(false)
    }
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

        {err.auth && (
          <p style={{ color: '#dc2626', background: '#fef2f2', padding: '10px 12px', borderRadius: 8, fontSize: 13, marginBottom: 14 }}>
            {err.auth}
          </p>
        )}

        <Field label={karyawan ? 'Nama pengguna' : 'Nomor telepon'} icon={karyawan ? User : Phone} error={err.identitas}>
          {a => (
            <input
              {...a}
              type={karyawan ? 'text' : 'tel'}
              inputMode={karyawan ? 'text' : 'tel'}
              autoComplete="username"
              placeholder={karyawan ? 'Contoh: akhmad.danil' : 'Contoh: 0812 3456 7890'}
              value={identitas}
              onChange={e => { setIdentitas(e.target.value); setErr({ ...err, identitas: undefined, auth: undefined }) }}
            />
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
                setErr({ ...err, sandi: undefined, auth: undefined })
              }}
            />
          )}
        </Field>
        <p style={{ textAlign: 'right', margin: '-6px 0 14px' }}><Link className="id" to="/lupa-sandi">Lupa kata sandi?</Link></p>
        <button type="submit" disabled={loading} className="btn pr" style={{ width: '100%', justifyContent: 'center', height: 42 }}>
          {loading ? 'Memproses...' : 'Masuk'}
        </button>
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
