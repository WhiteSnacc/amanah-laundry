// Data dummy statis. Ganti dengan data dari API saat backend siap.
export type Status = 'Diterima' | 'Diproses' | 'Siap Diambil' | 'Diambil' | 'Lunas'

export interface Order {
  id: string
  nama: string
  layanan: string
  berat: string
  total: string
  status: Status
  tgl: string
}

export const orders: Order[] = [
  { id: 'AL-0412', nama: 'Siti Rahma', layanan: 'Cuci Kering Lipat', berat: '4,5 kg', total: 'Rp67.500', status: 'Diproses', tgl: '30 Nov' },
  { id: 'AL-0411', nama: 'Budi Santoso', layanan: 'Cuci Setrika Express', berat: '3 kg', total: 'Rp45.000', status: 'Siap Diambil', tgl: '30 Nov' },
  { id: 'AL-0410', nama: 'Dewi Lestari', layanan: 'Setrika per kg', berat: '6 kg', total: 'Rp30.000', status: 'Diterima', tgl: '30 Nov' },
  { id: 'AL-0409', nama: 'Rizky Fadhillah', layanan: 'Cuci Kering Lipat', berat: '7 kg', total: 'Rp25.000', status: 'Diproses', tgl: '29 Nov' },
  { id: 'AL-0408', nama: 'Nurul Hidayah', layanan: 'Cuci Saja', berat: '7 kg', total: 'Rp10.000', status: 'Siap Diambil', tgl: '29 Nov' },
  { id: 'AL-0407', nama: 'Ahmad Fauzi', layanan: 'Cuci Setrika Express', berat: '2 kg', total: 'Rp30.000', status: 'Diambil', tgl: '28 Nov' },
  { id: 'AL-0406', nama: 'Putri Amelia', layanan: 'Cuci Kering Lipat', berat: '5 kg', total: 'Rp25.000', status: 'Diambil', tgl: '28 Nov' },
]

export const pendapatanHarian = [
  { label: 'Sen', v: [42] }, { label: 'Sel', v: [55] }, { label: 'Rab', v: [48] }, { label: 'Kam', v: [63] },
  { label: 'Jum', v: [58] }, { label: 'Sab', v: [82] }, { label: 'Min', v: [70] },
]

export const arusKas = [
  { label: 'Jun', v: [72, 36] }, { label: 'Jul', v: [80, 39] }, { label: 'Agu', v: [76, 37] },
  { label: 'Sep', v: [90, 44] }, { label: 'Okt', v: [86, 40] }, { label: 'Nov', v: [100, 46] },
]

export const layanan = [
  ['Cuci Saja 7 kg', 'Rp10.000'],
  ['Cuci Kering Lipat 7 kg', 'Rp25.000'],
  ['Cuci Setrika Express 6 jam /kg', 'Rp15.000'],
  ['Cuci Setrika Express 1 hari /kg', 'Rp10.000'],
  ['Setrika /kg 2 hari', 'Rp5.000'],
]