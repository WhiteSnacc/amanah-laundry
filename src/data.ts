import { formatTanggalJam } from './utils/slaCalculator'

export type Status = 'Diterima' | 'Diproses' | 'Siap Diambil' | 'Diambil' | 'Lunas'

export interface Order {
  id: string
  nama: string
  layanan: string
  berat: string
  total: string
  status: Status
  tgl: string
  estimasiSelesai?: string
  deadlineIso?: string
  catatanSla?: string
}

function buatDeadlineRelatif(selisihJam: number): { deadlineIso: string; estimasiSelesai: string } {
  const target = new Date(Date.now() + selisihJam * 60 * 60 * 1000)
  return {
    deadlineIso: target.toISOString(),
    estimasiSelesai: formatTanggalJam(target),
  }
}

function buatDataAwal(): Order[] {
  const d1 = buatDeadlineRelatif(2.5)   // Mepet deadline (untuk demo prioritas)
  const d2 = buatDeadlineRelatif(-1)    // Sudah selesai
  const d3 = buatDeadlineRelatif(18)    // Aman
  const d4 = buatDeadlineRelatif(-2)    // Terlambat (untuk demo peringatan SLA)
  const d5 = buatDeadlineRelatif(-3)    // Sudah selesai
  const d6 = buatDeadlineRelatif(-12)   // Diambil
  const d7 = buatDeadlineRelatif(-14)   // Diambil

  return [
    {
      id: 'AL-0412',
      nama: 'Siti Rahma',
      layanan: 'Cuci Kering Lipat',
      berat: '4,5 kg',
      total: 'Rp67.500',
      status: 'Diproses',
      tgl: '30 Nov',
      ...d1,
      catatanSla: 'Normal sesuai SLA standar',
    },
    {
      id: 'AL-0411',
      nama: 'Budi Santoso',
      layanan: 'Cuci Setrika Express 6 Jam',
      berat: '3 kg',
      total: 'Rp45.000',
      status: 'Siap Diambil',
      tgl: '30 Nov',
      ...d2,
      catatanSla: 'Selesai sebelum batas waktu',
    },
    {
      id: 'AL-0410',
      nama: 'Dewi Lestari',
      layanan: 'Setrika per kg',
      berat: '6 kg',
      total: 'Rp30.000',
      status: 'Diterima',
      tgl: '30 Nov',
      ...d3,
      catatanSla: 'Normal sesuai SLA standar',
    },
    {
      id: 'AL-0409',
      nama: 'Rizky Fadhillah',
      layanan: 'Cuci Kering Lipat',
      berat: '7 kg',
      total: 'Rp25.000',
      status: 'Diproses',
      tgl: '29 Nov',
      ...d4,
      catatanSla: 'Antrean padat (+5 jam)',
    },
    {
      id: 'AL-0408',
      nama: 'Nurul Hidayah',
      layanan: 'Cuci Saja',
      berat: '7 kg',
      total: 'Rp10.000',
      status: 'Siap Diambil',
      tgl: '29 Nov',
      ...d5,
      catatanSla: 'Selesai tepat waktu',
    },
    {
      id: 'AL-0407',
      nama: 'Ahmad Fauzi',
      layanan: 'Cuci Setrika Express 6 Jam',
      berat: '2 kg',
      total: 'Rp30.000',
      status: 'Diambil',
      tgl: '28 Nov',
      ...d6,
      catatanSla: 'Selesai tepat waktu',
    },
    {
      id: 'AL-0406',
      nama: 'Putri Amelia',
      layanan: 'Cuci Kering Lipat',
      berat: '5 kg',
      total: 'Rp25.000',
      status: 'Diambil',
      tgl: '28 Nov',
      ...d7,
      catatanSla: 'Selesai tepat waktu',
    },
  ]
}

export const orders: Order[] = buatDataAwal()

const STORAGE_ORDERS_KEY = 'amanah_laundry_orders_v1'
const STORAGE_KAPASITAS_KEY = 'amanah_laundry_kapasitas_v1'

export function getStoredOrders(): Order[] {
  try {
    const raw = localStorage.getItem(STORAGE_ORDERS_KEY)
    if (!raw) {
      const awal = buatDataAwal()
      localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(awal))
      return awal
    }
    const parsed = JSON.parse(raw) as Order[]
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : buatDataAwal()
  } catch {
    return buatDataAwal()
  }
}

export function saveStoredOrders(nextOrders: Order[]): void {
  try {
    localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(nextOrders))
    window.dispatchEvent(new Event('amanah-data-updated'))
  } catch {
    // Abaikan jika storage penuh
  }
}

export function resetDemoOrders(): Order[] {
  const awal = buatDataAwal()
  saveStoredOrders(awal)
  saveKapasitasHarian(35)
  return awal
}

export function getKapasitasHarian(): number {
  try {
    const raw = localStorage.getItem(STORAGE_KAPASITAS_KEY)
    const num = raw ? Number(raw) : 35
    return Number.isFinite(num) && num >= 5 ? num : 35
  } catch {
    return 35
  }
}

export function saveKapasitasHarian(kg: number): void {
  try {
    const aman = Math.max(5, Math.round(kg))
    localStorage.setItem(STORAGE_KAPASITAS_KEY, String(aman))
    window.dispatchEvent(new Event('amanah-data-updated'))
  } catch {
    // Abaikan jika storage penuh
  }
}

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