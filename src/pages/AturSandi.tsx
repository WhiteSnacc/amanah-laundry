import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Lock, ShieldCheck } from 'lucide-react'
import { AuthLayout, EmptyState, Field, PasswordInput } from '../components/ui'

const kosong = { sandi: '', ulang: '' }

export default function AturSandi() {
  const [f, setF] = useState(kosong)
  const [err, setErr] = useState<Partial<Record<keyof typeof kosong, string>>>({})
  const [selesai, setSelesai] = useState(false)

  const ubah = (k: keyof typeof kosong) => (e: ChangeEvent<HTMLInputElement>) => {
    setF({ ...f, [k]: e.target.value })
    setErr({ ...err, [k]: undefined })
  }

  function simpan(e: FormEvent) {
    e.preventDefault()
    const er: typeof err = {}
    if (f.sandi.length < 6) er.sandi = 'Kata sandi minimal 6 karakter.'
    if (!f.ulang) er.ulang = 'Ulangi kata sandi baru Anda.'
    else if (f.ulang !== f.sandi) er.ulang = 'Kata sandi tidak sama.'
    if (Object.keys(er).length) return setErr(er)
    setSelesai(true)
  }

  return (
    <AuthLayout>
      <div className="fb">
        {selesai ? (
          <EmptyState icon={ShieldCheck} title="Kata sandi diperbarui" text="Kata sandi baru Anda sudah tersimpan. Silakan masuk menggunakan kata sandi tersebut.">
            <Link className="btn pr" to="/masuk"><ArrowLeft />Kembali ke halaman masuk</Link>
          </EmptyState>
        ) : (
          <form onSubmit={simpan} noValidate>
            <h1>Atur kata sandi baru</h1>
            <p>Buat kata sandi baru untuk akun Anda.</p>
            <Field label="Kata sandi baru" icon={Lock} error={err.sandi} hint="Minimal 6 karakter.">
  {a => (
    <PasswordInput
      {...a}
      autoComplete="new-password"
      value={f.sandi}
      onChange={ubah('sandi')}
    />
  )}
</Field>

<Field label="Ulangi kata sandi baru" icon={Lock} error={err.ulang}>
  {a => (
    <PasswordInput
      {...a}
      autoComplete="new-password"
      value={f.ulang}
      onChange={ubah('ulang')}
    />
  )}
</Field>
            <button type="submit" className="btn pr" style={{ width: '100%', justifyContent: 'center', height: 42 }}>Simpan kata sandi</button>
            <p style={{ textAlign: 'center', marginTop: 16 }}><Link className="id" to="/masuk">Kembali ke halaman masuk</Link></p>
          </form>
        )}
      </div>
    </AuthLayout>
  )
}
