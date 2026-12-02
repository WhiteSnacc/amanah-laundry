import { Link } from 'react-router-dom'
import { Home, LogIn } from 'lucide-react'
import { Logo } from '../components/ui'

export default function NotFound() {
  return (
    <div className="nf">
      <div>
        <Logo />
        <p className="n4">404</p>
        <h1>Halaman tidak ditemukan</h1>
        <p style={{ color: 'var(--mu)', margin: '8px auto 20px', maxWidth: 380 }}>Alamat yang Anda buka tidak ada atau sudah dipindahkan. Periksa kembali tautannya atau kembali ke halaman utama.</p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link className="btn pr" to="/masuk"><LogIn />Halaman masuk</Link>
          <Link className="btn" to="/beranda"><Home />Beranda pelanggan</Link>
        </div>
      </div>
    </div>
  )
}
