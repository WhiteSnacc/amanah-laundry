import { useEffect, useState } from 'react'
import type { Layanan, Status } from './data'

export const BERAT_PAKET = 7

export const rupiah = (n: number) => `${n < 0 ? '−' : ''}Rp${Math.abs(Math.round(n)).toLocaleString('id-ID')}`
export const kg = (n: number) => `${String(n).replace('.', ',')} kg`

/** "4,5" atau "4.5" → 4.5; selain angka → NaN */
export const desimal = (s: string) => {
  const t = s.trim()
  return /^\d+([.,]\d+)?$/.test(t) ? parseFloat(t.replace(',', '.')) : NaN
}
/** "15.000" atau "15000" → 15000; selain angka → NaN */
export const bulat = (s: string) => {
  const t = s.trim()
  return /^\d[\d.]*$/.test(t) ? Number(t.replace(/\./g, '')) : NaN
}

export const hitungTotal = (l: Layanan, berat: number) =>
  l.satuan === 'paket' ? Math.ceil(berat / BERAT_PAKET) * l.harga : Math.round(berat * l.harga)
export const satuanLabel = (l: Pick<Layanan, 'satuan'>) => (l.satuan === 'paket' ? `/ paket ${BERAT_PAKET} kg` : '/ kg')
export const estimasiLabel = (jam: number) => (jam < 24 ? `${jam} jam` : `${Math.round(jam / 24)} hari`)

export const tahap: Status[] = ['Diterima', 'Diproses', 'Siap Diambil', 'Diambil']
export const posisiTahap = (s: Status) =>
  s === 'Diambil' || s === 'Lunas' ? { current: 3, done: true } : { current: tahap.indexOf(s), done: false }

export const hpValid = (s: string) => /^(\+62|62|0)8\d{8,11}$/.test(s.replace(/[\s-]/g, ''))
export const emailValid = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)
export const inisial = (n: string) => n.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase()

const dua = (n: number) => String(n).padStart(2, '0')
export const hariIni = () => {
  const d = new Date()
  return `${d.getFullYear()}-${dua(d.getMonth() + 1)}-${dua(d.getDate())}`
}
export const tglIndo = (iso: string) =>
  new Date(`${iso}T00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
export const tglPendek = (d = new Date()) => d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })

/** CSV dengan pemisah titik koma (cocok untuk Excel berlokal Indonesia). */
export function eksporCsv(namaFile: string, baris: (string | number)[][]) {
  const esc = (v: string | number) => {
    let s = String(v)
    if (typeof v === 'string' && /^[=+\-@]/.test(s)) s = `'${s}` // cegah formula injection
    return /[";\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
  }
  const isi = '\ufeff' + baris.map(r => r.map(esc).join(';')).join('\r\n')
  const url = URL.createObjectURL(new Blob([isi], { type: 'text/csv;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = namaFile
  a.click()
  URL.revokeObjectURL(url)
}

/** Simulasi pemuatan data. Ganti dengan status loading dari API saat backend tersedia. */
export function useLoading(ms = 450) {
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), ms)
    return () => clearTimeout(t)
  }, [ms])
  return loading
}
