import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Lock, Phone, User } from 'lucide-react'
import { Logo } from '../components/ui'

export default function Login() {
  const navigate = useNavigate()
  const [karyawan, setKaryawan] = useState(true)
  const [identitas, setIdentitas] = useState('')
  const [sandi, setSandi] = useState('')
  const [error, setError] = useState('')
  const Ikon = karyawan ? User : Phone

  function gantiTab(k: boolean) {
    setKaryawan(k)
    setIdentitas('')
    setSandi('')
    setError('')
  }

  function masuk(e: FormEvent) {
    e.preventDefault()
    if (!identitas.trim() || !sandi) {
      setError(`${karyawan ? 'Nama pengguna' : 'Nomor telepon'} dan kata sandi wajib diisi.`)
      return
    }
    setError('')
    navigate(karyawan ? '/dashboard' : '/beranda')
  }

  return (
    <div className="login">
      <div className="lv">
        <Logo />
        <div>
          <h1>Cucian bersih, urusan tercatat rapi.</h1>
          <p>Satu tempat untuk karyawan mengelola pesanan dan keuangan, dan untuk pelanggan memantau cucian.</p>
        </div>
        <small>AMANAH Laundry · Buka setiap hari 08.00–21.30 WIB</small>
      </div>
      <div className="lf">
        <form className="fb" onSubmit={masuk}>
          <h1>Selamat datang</h1>
          <p>Masuk untuk melanjutkan ke akun Anda.</p>
          <div className="tabs">
            <button type="button" className={karyawan ? 'on' : ''} onClick={() => gantiTab(true)}>Karyawan</button>
            <button type="button" className={karyawan ? '' : 'on'} onClick={() => gantiTab(false)}>Pelanggan</button>
          </div>
          <div className="fld">
            <label>{karyawan ? 'Nama pengguna' : 'Nomor telepon'}</label>
            <div className="fi">
              <Ikon />
              <input
                placeholder={karyawan ? 'Contoh: akhmad.danil' : 'Contoh: 0813 7632 4994'}
                value={identitas}
                onChange={e => setIdentitas(e.target.value)}
              />
            </div>
          </div>
          <div className="fld">
            <label>Kata sandi</label>
            <div className="fi">
              <Lock />
              <input type="password" value={sandi} onChange={e => setSandi(e.target.value)} />
            </div>
          </div>
          {error && <p style={{ color: '#b42318', fontSize: 13, margin: '0 0 12px' }}>{error}</p>}
          <button type="submit" className="btn pr" style={{ width: '100%', justifyContent: 'center', height: 42 }}>Masuk</button>
          <p style={{ textAlign: 'center', color: 'var(--mu)', fontSize: 12.5, marginTop: 16 }}>
            Data Anda hanya dapat diakses oleh karyawan dan pelanggan terdaftar.
          </p>
        </form>
      </div>
    </div>
  )
}