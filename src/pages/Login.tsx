import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Lock, Phone, User } from 'lucide-react'
import { Logo } from '../components/ui'

export default function Login() {
  const [karyawan, setKaryawan] = useState(true)
  const Ikon = karyawan ? User : Phone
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
        <div className="fb">
          <h1>Selamat datang</h1>
          <p>Masuk untuk melanjutkan ke akun Anda.</p>
          <div className="tabs">
            <button className={karyawan ? 'on' : ''} onClick={() => setKaryawan(true)}>Karyawan</button>
            <button className={karyawan ? '' : 'on'} onClick={() => setKaryawan(false)}>Pelanggan</button>
          </div>
          <div className="fld">
            <label>{karyawan ? 'Nama pengguna' : 'Nomor telepon'}</label>
            <div className="fi"><Ikon /><input placeholder={karyawan ? 'Contoh: akhmad.danil' : 'Contoh: 0813 7632 4994'} /></div>
          </div>
          <div className="fld">
            <label>Kata sandi</label>
            <div className="fi"><Lock /><input type="password" defaultValue="amanah123" /></div>
          </div>
          <Link className="btn pr" style={{ width: '100%', justifyContent: 'center', height: 42 }} to={karyawan ? '/dashboard' : '/beranda'}>Masuk</Link>
          <p style={{ textAlign: 'center', color: 'var(--mu)', fontSize: 12.5, marginTop: 16 }}>
            Data Anda hanya dapat diakses oleh karyawan dan pelanggan terdaftar.
          </p>
        </div>
      </div>
    </div>
  )
}