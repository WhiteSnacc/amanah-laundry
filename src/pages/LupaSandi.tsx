import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, MailCheck, User } from 'lucide-react'
import { AuthLayout, EmptyState, Field } from '../components/ui'

export default function LupaSandi() {
  const [identitas, setIdentitas] = useState('')
  const [err, setErr] = useState('')
  const [terkirim, setTerkirim] = useState(false)

  function kirim(e: FormEvent) {
    e.preventDefault()
    if (identitas.trim().length < 3) return setErr('Isi nama pengguna atau nomor telepon yang terdaftar.')
    setTerkirim(true)
  }

  return (
    <AuthLayout>
      <div className="fb">
        {terkirim ? (
          <EmptyState icon={MailCheck} title="Permintaan dikirim" text="Jika akun tersebut terdaftar, petunjuk mengatur ulang kata sandi akan dikirim. Belum menerima? Hubungi pengelola AMANAH Laundry.">
            <Link className="btn pr" to="/masuk"><ArrowLeft />Kembali ke halaman masuk</Link>
          </EmptyState>
        ) : (
          <form onSubmit={kirim} noValidate>
            <h1>Lupa kata sandi?</h1>
            <p>Masukkan nama pengguna atau nomor telepon Anda. Kami kirimkan petunjuk untuk mengatur ulang kata sandi.</p>
            <Field label="Nama pengguna atau nomor telepon" icon={User} error={err}>
              {a => <input {...a} autoComplete="username" value={identitas} onChange={e => { setIdentitas(e.target.value); setErr('') }} />}
            </Field>
            <button type="submit" className="btn pr" style={{ width: '100%', justifyContent: 'center', height: 42 }}>Kirim petunjuk</button>
            <p style={{ textAlign: 'center', marginTop: 16 }}><Link className="id" to="/masuk">Kembali ke halaman masuk</Link></p>
          </form>
        )}
      </div>
    </AuthLayout>
  )
}
