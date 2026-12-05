import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Lock, Phone, User } from 'lucide-react'
import { AuthLayout, Field, PasswordInput } from '../components/ui'
import { useStore } from '../store'
import { hpValid } from '../utils'
import { daftarPelanggan } from '../services/authService'

const kosong = { nama: '', hp: '', sandi: '', ulang: '' }

export default function Daftar() {
  const navigate = useNavigate()
  const { toast } = useStore()
  const [f, setF] = useState(kosong)
  const [loading, setLoading] = useState(false)
  const [err, setErr] = useState<Partial<Record<keyof typeof kosong | 'auth', string>>>({})

  const ubah = (k: keyof typeof kosong) => (e: ChangeEvent<HTMLInputElement>) => {
    setF({ ...f, [k]: e.target.value })
    setErr({ ...err, [k]: undefined, auth: undefined })
  }

  async function daftar(e: FormEvent) {
    e.preventDefault()
    const er: typeof err = {}
    if (f.nama.trim().length < 3) er.nama = 'Nama lengkap wajib diisi, minimal 3 huruf.'
    if (!f.hp.trim()) er.hp = 'Nomor telepon wajib diisi.'
    else if (!hpValid(f.hp)) er.hp = 'Format nomor tidak valid. Contoh: 0812 3456 7890.'
    if (f.sandi.length < 6) er.sandi = 'Kata sandi minimal 6 karakter.'
    if (!f.ulang) er.ulang = 'Ulangi kata sandi Anda.'
    else if (f.ulang !== f.sandi) er.ulang = 'Kata sandi tidak sama.'
    if (Object.keys(er).length) return setErr(er)

    setLoading(true)
    try {
      await daftarPelanggan(f.nama, f.hp, f.sandi)
      toast('Pendaftaran berhasil. Silakan masuk.')
      navigate('/masuk')
    } catch (error: any) {
      setErr({ auth: error.message || 'Gagal mendaftar. Nomor telepon mungkin sudah terdaftar.' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout>
      <form className="fb" onSubmit={daftar} noValidate>
        <h1>Daftar akun pelanggan</h1>
        <p>Buat akun untuk memesan dan memantau cucian Anda.</p>

        {err.auth && (
          <p style={{ color: '#dc2626', background: '#fef2f2', padding: '10px 12px', borderRadius: 8, fontSize: 13, marginBottom: 14 }}>
            {err.auth}
          </p>
        )}

        <Field label="Nama lengkap" icon={User} error={err.nama}>
          {a => <input {...a} type="text" autoComplete="name" placeholder="Contoh: Siti Rahma" value={f.nama} onChange={ubah('nama')} />}
        </Field>
        <Field label="Nomor telepon" icon={Phone} error={err.hp}>
          {a => <input {...a} type="tel" inputMode="tel" autoComplete="tel" placeholder="Contoh: 0812 3456 7890" value={f.hp} onChange={ubah('hp')} />}
        </Field>
        <Field label="Kata sandi" icon={Lock} error={err.sandi} hint="Minimal 6 karakter.">
          {a => (
            <PasswordInput
              {...a}
              autoComplete="new-password"
              value={f.sandi}
              onChange={ubah('sandi')}
            />
          )}
        </Field>
        <Field label="Ulangi kata sandi" icon={Lock} error={err.ulang}>
          {a => (
            <PasswordInput
              {...a}
              autoComplete="new-password"
              value={f.ulang}
              onChange={ubah('ulang')}
            />
          )}
        </Field>
        <button type="submit" disabled={loading} className="btn pr" style={{ width: '100%', justifyContent: 'center', height: 42 }}>
          {loading ? 'Mendaftarkan...' : 'Daftar'}
        </button>
        <p style={{ textAlign: 'center', color: 'var(--mu)', fontSize: 12.5, marginTop: 16 }}>
          Sudah punya akun? <Link className="id" to="/masuk">Masuk</Link>
        </p>
      </form>
    </AuthLayout>
  )
}