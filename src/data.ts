import { rupiah } from './utils'

export type Status = 'Diterima' | 'Diproses' | 'Siap Diambil' | 'Diambil' | 'Lunas'
export type StatusPembayaran = 'Lunas' | 'Belum Bayar'

export interface Order {
  id: string
  nama: string
  hp: string
  layanan: string
  berat: number
  total: number
  status: Status
  tgl: string
  estimasi?: string
  jadwal?: string
  catatan?: string
  statusPembayaran?: StatusPembayaran
}

export interface Layanan {
  id: string
  nama: string
  satuan: 'kg' | 'paket' // paket = 7 kg
  harga: number
  jam: number // estimasi selesai, dalam jam
}

export interface Pelanggan { nama: string; hp: string; alamat: string; bergabung: string }
export interface Profil { nama: string; hp: string; email: string; alamat: string }
export interface Transaksi { tgl: string; ket: string; kategori: string; jumlah: number }
export interface BulanLaporan { kode: string; label: string; pendek: string; pemasukan: number; pengeluaran: number }

export const layananAwal: Layanan[] = [
  { id: 'cuci-saja', nama: 'Cuci Saja', satuan: 'paket', harga: 10000, jam: 24 },
  { id: 'cuci-kering-lipat-reguler', nama: 'Cuci Kering Lipat Reguler', satuan: 'kg', harga: 6000, jam: 24 },
  { id: 'kering-saja', nama: 'Kering Saja', satuan: 'paket', harga: 10000, jam: 24 },
  { id: 'cuci-kering', nama: 'Cuci Kering', satuan: 'paket', harga: 20000, jam: 24 },
  { id: 'cuci-kering-lipat', nama: 'Cuci Kering Lipat', satuan: 'paket', harga: 25000, jam: 24 },
  { id: 'cuci-kering-lipat-kg', nama: 'Cuci Kering Lipat Kiloan', satuan: 'kg', harga: 5000, jam: 24 },
  { id: 'cuci-setrika-express-6-jam', nama: 'Cuci Setrika Express 6 Jam', satuan: 'kg', harga: 15000, jam: 6 },
  { id: 'cuci-setrika-2-hari', nama: 'Cuci Setrika 2 Hari', satuan: 'kg', harga: 7000, jam: 48 },
  { id: 'cuci-setrika-express-1-hari', nama: 'Cuci Setrika Express 1 Hari', satuan: 'kg', harga: 10000, jam: 24 },
  { id: 'setrika', nama: 'Setrika', satuan: 'kg', harga: 5000, jam: 48 },
]

export const profilAwal: Profil = {
  nama: 'Siti Rahma',
  hp: '0812 3456 7801',
  email: 'siti.rahma@contoh.id',
  alamat: 'Jl. Setia Budi No. 12, Medan',
}

export const pelangganAwal: Pelanggan[] = [
  { nama: 'Siti Rahma', hp: '0812 3456 7801', alamat: 'Jl. Setia Budi No. 12, Medan', bergabung: 'Jan 2026' },
  { nama: 'Budi Santoso', hp: '0821 5555 0142', alamat: 'Jl. Gatot Subroto No. 88, Medan', bergabung: 'Feb 2026' },
  { nama: 'Dewi Lestari', hp: '0857 1200 3345', alamat: 'Jl. Sei Batang Hari No. 5, Medan', bergabung: 'Mar 2026' },
  { nama: 'Rizky Fadhillah', hp: '0813 6000 7712', alamat: 'Jl. Dr. Mansur No. 21, Medan', bergabung: 'Apr 2026' },
  { nama: 'Nurul Hidayah', hp: '0852 7788 1290', alamat: 'Jl. Abdul Hakim No. 9, Medan', bergabung: 'Mei 2026' },
  { nama: 'Ahmad Fauzi', hp: '0822 9090 4411', alamat: 'Jl. Ringroad No. 140, Medan', bergabung: 'Jun 2026' },
  { nama: 'Putri Amelia', hp: '0878 3321 0098', alamat: 'Jl. Pancing No. 3, Medan', bergabung: 'Okt 2026' },
  { nama: 'Maya Sari', hp: '0838 4412 6670', alamat: 'Jl. Kapten Muslim No. 17, Medan', bergabung: 'Nov 2026' },
]

const p = (id: number, nama: string, layanan: string, berat: number, total: number, status: Status, tgl: string, extra: Partial<Order> = {}): Order => ({
  id: `AL-${String(id).padStart(4, '0')}`,
  nama,
  hp: pelangganAwal.find(c => c.nama === nama)?.hp ?? '-',
  layanan, berat, total, status, tgl, ...extra,
})

// Terbaru di atas. Total mengikuti tarif di layananAwal.
export const orderAwal: Order[] = [
  p(412, 'Siti Rahma', 'Cuci Kering Lipat', 4.5, 25000, 'Diproses', '30 Nov', { estimasi: '2 Des 2026, 17.00', catatan: 'Pisahkan baju putih. Tanpa pewangi.' }),
  p(411, 'Budi Santoso', 'Cuci Setrika Express 6 Jam', 3, 45000, 'Siap Diambil', '30 Nov', { estimasi: '30 Nov 2026, 17.00' }),
  p(410, 'Dewi Lestari', 'Setrika', 6, 30000, 'Diterima', '30 Nov', { catatan: 'Kemeja kerja, jangan terlalu kaku.' }),
  p(409, 'Rizky Fadhillah', 'Cuci Kering Lipat', 7, 25000, 'Diproses', '29 Nov'),
  p(408, 'Nurul Hidayah', 'Cuci Saja', 7, 10000, 'Siap Diambil', '29 Nov'),
  p(407, 'Ahmad Fauzi', 'Cuci Setrika Express 6 Jam', 2, 30000, 'Diambil', '28 Nov'),
  p(406, 'Putri Amelia', 'Cuci Kering Lipat', 5, 25000, 'Diambil', '28 Nov'),
  p(405, 'Siti Rahma', 'Cuci Setrika Express 1 Hari', 4, 40000, 'Diambil', '24 Nov'),
  p(404, 'Budi Santoso', 'Cuci Kering Lipat', 6, 25000, 'Diambil', '22 Nov'),
  p(403, 'Siti Rahma', 'Cuci Saja', 7, 10000, 'Diambil', '15 Nov'),
  p(402, 'Dewi Lestari', 'Cuci Kering Lipat', 7, 25000, 'Diambil', '12 Nov'),
  p(401, 'Ahmad Fauzi', 'Setrika', 4, 20000, 'Diambil', '8 Nov'),
]

export const slotJadwal = ['08.00–12.00', '12.00–16.00', '16.00–21.30']

export const pendapatanHarian = [
  { label: 'Sen', v: [42] }, { label: 'Sel', v: [55] }, { label: 'Rab', v: [48] }, { label: 'Kam', v: [63] },
  { label: 'Jum', v: [58] }, { label: 'Sab', v: [82] }, { label: 'Min', v: [70] },
]

export const bulanLaporan: BulanLaporan[] = [
  { kode: '2026-06', label: 'Juni 2026', pendek: 'Jun', pemasukan: 7600000, pengeluaran: 3700000 },
  { kode: '2026-07', label: 'Juli 2026', pendek: 'Jul', pemasukan: 8300000, pengeluaran: 4000000 },
  { kode: '2026-08', label: 'Agustus 2026', pendek: 'Agu', pemasukan: 7900000, pengeluaran: 3900000 },
  { kode: '2026-09', label: 'September 2026', pendek: 'Sep', pemasukan: 9400000, pengeluaran: 4500000 },
  { kode: '2026-10', label: 'Oktober 2026', pendek: 'Okt', pemasukan: 9800000, pengeluaran: 4600000 },
  { kode: '2026-11', label: 'November 2026', pendek: 'Nov', pemasukan: 11400000, pengeluaran: 5300000 },
]

const maks = Math.max(...bulanLaporan.map(b => b.pemasukan))
// Tinggi batang proporsional; nilai asli tampil di tooltip.
export const arusKas = bulanLaporan.map(b => ({
  label: b.pendek,
  v: [b.pemasukan, b.pengeluaran].map(n => Math.round((n / maks) * 100)),
  t: [rupiah(b.pemasukan), rupiah(b.pengeluaran)],
}))

const rasioMasuk: [string, number][] = [['Cuci Kering Lipat', 0.42], ['Cuci Setrika Express', 0.31], ['Cuci Saja', 0.15], ['Setrika', 0.12]]
const rasioKeluar: [string, number][] = [['Bahan baku (deterjen, pewangi)', 0.34], ['Gaji karyawan', 0.36], ['Listrik dan air', 0.17], ['Lain-lain', 0.13]]

/** Membagi total ke kategori; kategori terakhir menyerap sisa agar jumlahnya pas. */
export const rincian = (total: number, jenis: 'masuk' | 'keluar'): [string, number][] => {
  const rasio = jenis === 'masuk' ? rasioMasuk : rasioKeluar
  let sisa = total
  return rasio.map(([nama, r], i) => {
    const v = i === rasio.length - 1 ? sisa : Math.round((total * r) / 1000) * 1000
    sisa -= v
    return [nama, v]
  })
}

export const transaksiAwal: Transaksi[] = [
  { tgl: '30 Nov', ket: 'Pembayaran AL-0412', kategori: 'Pemasukan', jumlah: 25000 },
  { tgl: '30 Nov', ket: 'Deterjen dan pewangi', kategori: 'Bahan baku', jumlah: -340000 },
  { tgl: '29 Nov', ket: 'Pembayaran AL-0409', kategori: 'Pemasukan', jumlah: 25000 },
  { tgl: '28 Nov', ket: 'Listrik dan air', kategori: 'Operasional', jumlah: -820000 },
  { tgl: '28 Nov', ket: 'Pembayaran AL-0407', kategori: 'Pemasukan', jumlah: 30000 },
  { tgl: '28 Nov', ket: 'Pembayaran AL-0406', kategori: 'Pemasukan', jumlah: 25000 },
  { tgl: '27 Nov', ket: 'Gaji karyawan', kategori: 'Gaji', jumlah: -1900000 },
  { tgl: '24 Nov', ket: 'Pembayaran AL-0405', kategori: 'Pemasukan', jumlah: 40000 },
  { tgl: '22 Nov', ket: 'Pembayaran AL-0404', kategori: 'Pemasukan', jumlah: 25000 },
  { tgl: '20 Nov', ket: 'Plastik dan hanger', kategori: 'Bahan baku', jumlah: -210000 },
  { tgl: '15 Nov', ket: 'Pembayaran AL-0403', kategori: 'Pemasukan', jumlah: 10000 },
  { tgl: '12 Nov', ket: 'Pembayaran AL-0402', kategori: 'Pemasukan', jumlah: 25000 },
]
