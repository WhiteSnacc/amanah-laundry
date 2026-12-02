
import { useState, type FormEvent } from 'react'
import {
  Download,
  Plus,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react'

import { arusKas, transaksiAwal, type Transaksi } from '../data'
import {
  BarChart,
  DataTable,
  PageHeader,
  Pagination,
  SkeletonCards,
  SkeletonTable,
  StatCard,
  Modal,
  Field,
} from '../components/ui'

import { useStore } from '../store'
import { eksporCsv, rupiah, useLoading } from '../utils'

const UKURAN = 5

export default function Keuangan() {
  const { toast } = useStore()
  const loading = useLoading()

  const [hal, setHal] = useState(1)
  const [modal, setModal] = useState(false)
  const [transaksi, setTransaksi] = useState<Transaksi[]>(transaksiAwal)

  const baris = transaksi.slice(
    (hal - 1) * UKURAN,
    hal * UKURAN
  )

  function ekspor() {
    eksporCsv(
      'transaksi-keuangan.csv',
      [
        ['Tanggal', 'Keterangan', 'Kategori', 'Jumlah (Rp)'],
        ...transaksi.map(t => [
          t.tgl,
          t.ket,
          t.kategori,
          t.jumlah,
        ]),
      ]
    )

    toast('Transaksi berhasil diekspor.')
  }

  function simpanTransaksi(data: Transaksi) {
    setTransaksi(prev => [data, ...prev])
    setHal(1)
    setModal(false)
    toast('Transaksi berhasil dicatat.')
  }

  return (
    <>
      <PageHeader
        title="Keuangan"
        sub="Arus kas dan transaksi usaha, Juni–November 2026."
      >
        <button className="btn" onClick={ekspor}>
          <Download />
          Ekspor transaksi
        </button>

        <button
          className="btn pr"
          onClick={() => setModal(true)}
        >
          <Plus />
          Catat transaksi
        </button>
      </PageHeader>

      {loading ? (
        <>
          <SkeletonCards n={3} />
          <SkeletonTable />
        </>
      ) : (
        <>
          <div className="g g3 mb">
            <StatCard
              label="Pemasukan November"
              value="Rp11,4 jt"
              note={<><span className="up">+16%</span> dari Oktober</>}
              icon={TrendingUp}
            />

            <StatCard
              label="Pengeluaran November"
              value="Rp5,3 jt"
              note={<><span className="dn">+15%</span> dari Oktober</>}
              icon={TrendingDown}
            />

            <StatCard
              label="Laba bersih"
              value="Rp6,1 jt"
              note="Margin 53,5%"
              icon={Wallet}
            />
          </div>

          <div className="card mb">
            <div className="ch">
              <div>
                <h2>Arus kas 6 bulan</h2>
                <small>
                  Arahkan kursor ke batang untuk melihat nilainya
                </small>
              </div>

              <div
                style={{
                  display: 'flex',
                  gap: 14,
                  fontSize: 12.5,
                  color: 'var(--mu)',
                }}
              >
                <span>
                  <b style={{ color: 'var(--p)' }}>■</b> Pemasukan
                </span>
                <span>
                  <b style={{ color: 'var(--a)' }}>■</b> Pengeluaran
                </span>
              </div>
            </div>

            <BarChart data={arusKas} all />
          </div>

          <div className="card">
            <h2 style={{ marginBottom: 8 }}>
              Riwayat transaksi
            </h2>

            <DataTable
              heads={[
                'Tanggal',
                'Keterangan',
                'Kategori',
                'Jumlah',
              ]}
              rows={baris.map(t => [
                t.tgl,
                t.ket,
                t.kategori,
                <b className={t.jumlah > 0 ? 'up' : 'dn'}>
                  {t.jumlah > 0 ? '+' : ''}
                  {rupiah(t.jumlah)}
                </b>,
              ])}
              right={[3]}
            />

            <Pagination
              page={hal}
              total={transaksi.length}
              size={UKURAN}
              onChange={setHal}
            />
          </div>
        </>
      )}

      <CatatTransaksiModal
        open={modal}
        onClose={() => setModal(false)}
        onSimpan={simpanTransaksi}
      />
    </>
  )
}

// ==================================
// MODAL CATAT TRANSAKSI
// ==================================

function CatatTransaksiModal({
  open,
  onClose,
  onSimpan,
}: {
  open: boolean
  onClose: () => void
  onSimpan: (data: Transaksi) => void
}) {
  const [tanggal, setTanggal] = useState(
    new Date().toLocaleDateString('en-CA')
  )

  const [jenis, setJenis] = useState('Pemasukan')
  const [ket, setKet] = useState('')
  const [kategori, setKategori] = useState('Bahan baku')
  const [jumlah, setJumlah] = useState('')
  const [error, setError] = useState('')

  function simpan(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()

    const nominal = Number(jumlah)

    if (!tanggal || !ket.trim() || !jumlah) {
      setError('Semua kolom wajib diisi.')
      return
    }

    if (!Number.isFinite(nominal) || nominal <= 0) {
      setError('Nominal harus lebih dari 0.')
      return
    }

    const tgl = new Date(
      `${tanggal}T00:00:00`
    ).toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
    })

    onSimpan({
      tgl,
      ket: ket.trim(),
      kategori: jenis === 'Pemasukan' ? 'Pemasukan' : kategori,
      jumlah: jenis === 'Pemasukan' ? nominal : -nominal,
    })

    setKet('')
    setJumlah('')
    setError('')
    setTanggal(new Date().toLocaleDateString('en-CA'))
    setJenis('Pemasukan')
    setKategori('Bahan baku')
  }

  return (
    <Modal
      open={open}
      title="Catat transaksi"
      onClose={onClose}
    >
      <form onSubmit={simpan} noValidate>

        <Field label="Tanggal transaksi">
          {a => (
            <input
              {...a}
              type="date"
              value={tanggal}
              onChange={e => setTanggal(e.target.value)}
            />
          )}
        </Field>

        <Field label="Jenis transaksi">
          {a => (
            <select
              {...a}
              value={jenis}
              onChange={e => setJenis(e.target.value)}
            >
              <option value="Pemasukan">Pemasukan</option>
              <option value="Pengeluaran">Pengeluaran</option>
            </select>
          )}
        </Field>

        <Field label="Keterangan transaksi">
          {a => (
            <input
              {...a}
              type="text"
              placeholder="Contoh: Pembelian deterjen"
              value={ket}
              onChange={e => setKet(e.target.value)}
            />
          )}
        </Field>

        {jenis === 'Pengeluaran' && (
          <Field label="Kategori pengeluaran">
            {a => (
              <select
                {...a}
                value={kategori}
                onChange={e => setKategori(e.target.value)}
              >
                <option value="Bahan baku">Bahan baku</option>
                <option value="Operasional">Operasional</option>
                <option value="Gaji">Gaji</option>
                <option value="Lainnya">Lainnya</option>
              </select>
            )}
          </Field>
        )}

        <Field label="Nominal transaksi (Rp)">
          {a => (
            <input
              {...a}
              type="number"
              min="1"
              placeholder="Contoh: 150000"
              value={jumlah}
              onChange={e => setJumlah(e.target.value)}
            />
          )}
        </Field>

        {error && (
          <p style={{ color: 'var(--er)', fontSize: 13 }}>
            {error}
          </p>
        )}

        <div className="acts">
          <button
            type="button"
            className="btn"
            onClick={onClose}
          >
            Batal
          </button>

          <button type="submit" className="btn pr">
            Simpan transaksi
          </button>
        </div>

      </form>
    </Modal>
  )
}
