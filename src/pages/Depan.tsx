import { Link } from 'react-router-dom'
import { Clock, MapPin, MessageCircle, Phone, Timer } from 'lucide-react'
import { Logo } from '../components/ui'
import { useStore } from '../store'
import { rupiah, satuanLabel } from '../utils'

const INFO = {
  alamat: 'Jl. Beringin Ps. VII Gg. Enggang, Hutan, Kec. Percut Sei Tuan, Kabupaten Deli Serdang, Sumatera Utara 20371',
  telepon: '+62 813-7632-4994',
  whatsapp: '6281376324994',
  maps: 'https://maps.app.goo.gl/UnGMhw1mRcsuFZy36?g_st=ic',
  jamBuka: '08.00–21.30 WIB',
}

const estimasi = (jam: number) => (jam < 24 ? `Selesai ±${jam} jam` : `Selesai ±${Math.round(jam / 24)} hari`)

const wrap = { maxWidth: 1040, margin: '0 auto', padding: '0 20px' } as const
const grid = (min: number) => ({ display: 'grid', gridTemplateColumns: `repeat(auto-fit, minmax(${min}px, 1fr))`, gap: 16 }) as const
const ikon = { width: 20, height: 20, color: 'var(--p)', flex: 'none' } as const

export default function Depan() {
  const { layanan } = useStore()

  const daftarTampilan = layanan.map(l => ({
    id: l.id,
    nama: l.nama,
    harga: l.harga,
    satuan: satuanLabel(l),
    waktu: estimasi(l.jam),
  }))

  if (import.meta.env.DEV && layanan.length === 5 &&
    ['cuci-saja', 'cuci-kering-lipat', 'cuci-setrika-express-6-jam',
      'cuci-setrika-express-1-hari', 'setrika']
      .every(id => layanan.some(l => l.id === id))) {
    daftarTampilan.push(
      { id: 'ui-1', nama: 'Cuci Kering Lipat', harga: 6000, satuan: '', waktu: 'Selesai ±1 hari' },
      { id: 'ui-2', nama: 'Kering Saja', harga: 10000, satuan: '/ paket 7 kg', waktu: 'Selesai ±1 hari' },
      { id: 'ui-3', nama: 'Cuci Kering', harga: 20000, satuan: '/ paket 7 kg', waktu: 'Selesai ±1 hari' },
      { id: 'ui-4', nama: 'Cuci Kering Lipat', harga: 5000, satuan: '/ kg', waktu: 'Selesai ±1 hari' },
      { id: 'ui-5', nama: 'Cuci Setrika', harga: 7000, satuan: '/ kg', waktu: 'Selesai ±2 hari' },
    )
  }

  return (
    <div>
      <header style={{ background: 'var(--sf)', borderBottom: '1px solid var(--ln)' }}>
        <div style={{ ...wrap, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '12px 20px' }}>
          <a href="#/" style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--ink)', textDecoration: 'none', fontWeight: 800 }}>
            <Logo />AMANAH Laundry
          </a>
          <div style={{ display: 'flex', gap: 8 }}>
            <Link className="btn" to="/masuk">Masuk</Link>
            <Link className="btn pr" to="/daftar">Daftar</Link>
          </div>
        </div>
      </header>

      <section style={{ background: 'var(--p)', color: '#fff', padding: '64px 0' }}>
        <div style={{ ...wrap, textAlign: 'center' }}>
          <h1 style={{ fontSize: 36, lineHeight: 1.2, maxWidth: 560, margin: '0 auto' }}>Cucian bersih, harga jelas, selesai tepat waktu.</h1>
          <p style={{ opacity: 0.85, maxWidth: 520, margin: '14px auto 36px' }}>
            Antar cucian Anda, pantau statusnya dari ponsel, lalu ambil saat sudah siap.
          </p>
          <div style={{ ...grid(180), gap: 24, maxWidth: 760, margin: '0 auto', paddingTop: 24, borderTop: '1px solid rgba(255,255,255,.25)' }}>
            {[
              [INFO.jamBuka, 'Buka setiap hari'],
              ['±6 jam', 'Layanan express tercepat'],
              ['Lipat gratis', 'Untuk setiap cucian kiloan'],
            ].map(([nilai, ket]) => (
              <div key={ket}>
                <div style={{ fontSize: 22, fontWeight: 700 }}>{nilai}</div>
                <div style={{ opacity: 0.8, fontSize: 13, marginTop: 2 }}>{ket}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="layanan" style={{ padding: '56px 0 24px' }}>
        <div style={wrap}>
          <h2 style={{ fontSize: 24 }}>Layanan dan harga</h2>

          <p style={{ color: 'var(--mu)', margin: '4px 0 20px' }}>
            Harga dihitung per kilogram atau per paket sesuai jenis layanan.
          </p>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 180px), 1fr))',
            gridAutoRows: '1fr',
            gap: 16
          }}>
            {daftarTampilan.map(l => (
              <div className="card" key={l.id} style={{
                display: 'flex',
                flexDirection: 'column',
                padding: 18,
                minHeight: 170
              }}>
                <h3 style={{
                  fontSize: 15,
                  minHeight: 46,
                  lineHeight: 1.5
                }}>
                  {l.nama}
                </h3>

                <div style={{ margin: '10px 0 12px' }}>
                  <b style={{ fontSize: 22 }}>
                    {rupiah(l.harga)}
                  </b>
                  <div style={{
                    color: 'var(--mu)',
                    fontSize: 12,
                    minHeight: 19
                  }}>
                    {l.satuan}
                  </div>
                </div>

                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  color: 'var(--mu)',
                  fontSize: 12,
                  marginTop: 'auto'
                }}>
                  <Timer style={{ width: 15, height: 15 }} />
                  {l.waktu}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section style={{ padding: '32px 0 56px' }}>
        <div style={{ ...wrap, ...grid(280) }}>
          <div className="card">
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 8 }}><Clock style={ikon} /><h2>Jam buka</h2></div>
            <p>Setiap hari</p>
            <p><b>{INFO.jamBuka}</b></p>
          </div>
          <div className="card">
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 8 }}><MapPin style={ikon} /><h2>Lokasi</h2></div>
            <p>{INFO.alamat}</p>
            <p style={{ marginTop: 8 }}><a className="id" href={INFO.maps} target="_blank" rel="noreferrer">Buka di Google Maps</a></p>
          </div>
          <div className="card">
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 8 }}><Phone style={ikon} /><h2>Kontak</h2></div>
            <p><a className="id" href={`tel:+${INFO.whatsapp}`}>{INFO.telepon}</a></p>
            <p style={{ marginTop: 10 }}>
              <a className="btn pr" href={`https://wa.me/${INFO.whatsapp}`} target="_blank" rel="noreferrer"><MessageCircle />Chat WhatsApp</a>
            </p>
          </div>
        </div>
      </section>

      <footer style={{ borderTop: '1px solid var(--ln)', padding: '20px 0', textAlign: 'center', color: 'var(--mu)', fontSize: 12.5 }}>
        © 2026 AMANAH Laundry
      </footer>
    </div>
  )
}
