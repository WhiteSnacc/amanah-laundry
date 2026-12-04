import type { Order } from '../data'

export type LevelBeban = 'Normal' | 'Padat' | 'Overload'
export type StatusSla = 'Aman' | 'Mepet Deadline' | 'Terlambat' | 'Selesai'

export interface InfoBebanKerja {
  totalKgAktif: number
  jumlahPesananAktif: number
  kapasitasHarian: number
  persentase: number
  level: LevelBeban
  tambahanJamReguler: number
  tambahanJamExpress: number
}

export interface HasilEstimasiSla {
  durasiDasarJam: number
  tambahanAntreanJam: number
  totalDurasiJam: number
  deadlineIso: string
  estimasiTeks: string
  catatan: string
  levelBeban: LevelBeban
  persentaseBeban: number
}

const DURASI_DASAR_LAYANAN: Record<string, number> = {
  'Cuci Setrika Express 6 Jam': 6,
  'Cuci Setrika Express': 6,
  'Cuci Saja': 12,
  'Cuci Kering Lipat': 24,
  'Setrika per kg': 48,
}

export function parseBeratKg(berat: string | number): number {
  if (typeof berat === 'number') return Number.isFinite(berat) ? berat : 0
  const angka = parseFloat(berat.replace(',', '.').replace(/[^\d.]/g, ''))
  return Number.isFinite(angka) ? angka : 0
}

export function formatTanggalJam(date: Date): string {
  const tgl = date.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
  })
  const jam = date.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
  return `${tgl}, ${jam.replace(':', '.')}`
}

export function hitungBebanAktif(orders: Order[], kapasitasHarian: number): InfoBebanKerja {
  const aktif = orders.filter((o) => o.status === 'Diterima' || o.status === 'Diproses')
  const totalKgAktif = Number(
    aktif.reduce((acc, o) => acc + parseBeratKg(o.berat), 0).toFixed(1)
  )
  const kapasitasAman = Math.max(5, kapasitasHarian)
  const persentase = Math.round((totalKgAktif / kapasitasAman) * 100)

  if (persentase >= 90) {
    return {
      totalKgAktif,
      jumlahPesananAktif: aktif.length,
      kapasitasHarian: kapasitasAman,
      persentase,
      level: 'Overload',
      tambahanJamReguler: 12,
      tambahanJamExpress: 3,
    }
  }

  if (persentase >= 60) {
    return {
      totalKgAktif,
      jumlahPesananAktif: aktif.length,
      kapasitasHarian: kapasitasAman,
      persentase,
      level: 'Padat',
      tambahanJamReguler: 5,
      tambahanJamExpress: 1.5,
    }
  }

  return {
    totalKgAktif,
    jumlahPesananAktif: aktif.length,
    kapasitasHarian: kapasitasAman,
    persentase,
    level: 'Normal',
    tambahanJamReguler: 0,
    tambahanJamExpress: 0,
  }
}

function sesuaikanJamOperasional(target: Date): { tanggal: Date; digeserTutup: boolean } {
  const hasil = new Date(target.getTime())
  const jam = hasil.getHours()
  const menit = hasil.getMinutes()

  // Jam operasional laundry: 08.00 - 21.00
  if (jam >= 21) {
    const lewatMenit = (jam - 21) * 60 + menit
    hasil.setDate(hasil.getDate() + 1)
    hasil.setHours(8, 0, 0, 0)
    hasil.setMinutes(hasil.getMinutes() + lewatMenit)
    return { tanggal: hasil, digeserTutup: true }
  }

  if (jam < 8) {
    const sisaMenit = jam * 60 + menit
    hasil.setHours(8, 0, 0, 0)
    hasil.setMinutes(hasil.getMinutes() + sisaMenit)
    return { tanggal: hasil, digeserTutup: true }
  }

  return { tanggal: hasil, digeserTutup: false }
}

export function hitungEstimasiSla(
  layanan: string,
  beratBaruKg: number,
  orders: Order[],
  kapasitasHarian: number,
  waktuMasuk: Date = new Date()
): HasilEstimasiSla {
  const beban = hitungBebanAktif(orders, kapasitasHarian)
  const durasiDasarJam = DURASI_DASAR_LAYANAN[layanan] ?? 24
  const isExpress = durasiDasarJam <= 6

  // Tambahan penalti apabila pesanan baru sendiri berukuran besar (> 10 kg)
  const penaltiBeratBesar = beratBaruKg > 10 ? (isExpress ? 1 : 4) : 0
  const tambahanAntreanJam =
    (isExpress ? beban.tambahanJamExpress : beban.tambahanJamReguler) + penaltiBeratBesar

  const totalDurasiJam = durasiDasarJam + tambahanAntreanJam
  const mentahSelesai = new Date(waktuMasuk.getTime() + totalDurasiJam * 60 * 60 * 1000)
  const { tanggal: finalSelesai, digeserTutup } = sesuaikanJamOperasional(mentahSelesai)

  const alasan: string[] = []
  if (tambahanAntreanJam > 0) {
    alasan.push(`Antrean ${beban.level.toLowerCase()} (+${tambahanAntreanJam} jam)`)
  }
  if (digeserTutup) {
    alasan.push('menyesuaikan jam buka 08.00')
  }

  return {
    durasiDasarJam,
    tambahanAntreanJam,
    totalDurasiJam,
    deadlineIso: finalSelesai.toISOString(),
    estimasiTeks: formatTanggalJam(finalSelesai),
    catatan: alasan.length > 0 ? alasan.join(' · ') : 'Normal sesuai SLA standar',
    levelBeban: beban.level,
    persentaseBeban: beban.persentase,
  }
}

export function cekStatusSla(
  order: Order,
  sekarang: Date = new Date()
): { status: StatusSla; keterangan: string } {
  if (order.status === 'Siap Diambil' || order.status === 'Diambil' || order.status === 'Lunas') {
    return { status: 'Selesai', keterangan: 'Selesai tepat waktu' }
  }

  if (!order.deadlineIso) {
    return { status: 'Aman', keterangan: 'Sesuai jadwal' }
  }

  const deadline = new Date(order.deadlineIso)
  const selisihMenit = Math.round((deadline.getTime() - sekarang.getTime()) / (60 * 1000))

  if (selisihMenit < 0) {
    const telatJam = Math.max(1, Math.ceil(Math.abs(selisihMenit) / 60))
    return { status: 'Terlambat', keterangan: `Lewat ${telatJam} jam` }
  }

  if (selisihMenit <= 240) {
    const sisaJam = Math.floor(selisihMenit / 60)
    const sisaMenit = selisihMenit % 60
    const label = sisaJam > 0 ? `${sisaJam}j ${sisaMenit}m lagi` : `${sisaMenit} menit lagi`
    return { status: 'Mepet Deadline', keterangan: label }
  }

  const sisaJamTotal = Math.round(selisihMenit / 60)
  return { status: 'Aman', keterangan: `Sisa ±${sisaJamTotal} jam` }
}