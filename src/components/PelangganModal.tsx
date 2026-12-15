
import { useState, type FormEvent } from 'react'
import type { Pelanggan } from '../data'
import { Field, Modal } from './ui'
import { useStore } from '../store'

interface PelangganModalProps {
  open: boolean
  awal?: Pelanggan
  onClose: () => void
  onSimpan?: (pelanggan: Pelanggan) => void
}

export function PelangganModal({
  open,
  awal,
  onClose,
  onSimpan,
}: PelangganModalProps) {
  return (
    <Modal
      open={open}
      title={awal ? 'Ubah data pelanggan' : 'Tambah pelanggan'}
      onClose={onClose}
    >
      <PelangganForm awal={awal} onClose={onClose} onSimpan={onSimpan} />
    </Modal>
  )
}

function PelangganForm({
  awal,
  onClose,
  onSimpan,
}: {
  awal?: Pelanggan
  onClose: () => void
  onSimpan?: (pelanggan: Pelanggan) => void
}) {
  const { pelanggan, simpanPelanggan, toast } = useStore()

  const [f, setF] = useState({
    nama: awal?.nama ?? '',
    hp: awal?.hp ?? '',
    alamat: awal?.alamat === '-' ? '' : awal?.alamat ?? '',
  })

  const [err, setErr] = useState<
    Partial<Record<keyof typeof f, string>>
  >({})

  function ubah(k: keyof typeof f, v: string) {
    setF({ ...f, [k]: v })
    setErr({ ...err, [k]: undefined })
  }

  function simpan(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()

    const er: typeof err = {}
    const nama = f.nama.trim()
    const hp = f.hp.trim()
    const alamat = f.alamat.trim()

    if (nama.length < 3) {
      er.nama = 'Nama pelanggan minimal 3 huruf.'
    } else if (
      pelanggan.some(
        p =>
          p.nama.toLowerCase() === nama.toLowerCase() &&
          p.nama !== awal?.nama
      )
    ) {
      er.nama = 'Nama pelanggan sudah terdaftar.'
    }

    if (!hp) {
      er.hp = 'Nomor telepon wajib diisi.'
    } else if (!/^\+?[\d\s()-]{8,16}$/.test(hp)) {
      er.hp = 'Format nomor telepon tidak valid.'
    }

    if (Object.keys(er).length > 0) {
      setErr(er)
      return
    }

    const baru: Pelanggan = {
      nama,
      hp,
      alamat: alamat || '-',
      bergabung:
        awal?.bergabung ??
        new Date().toLocaleDateString('en-US', {
          month: 'short',
          year: 'numeric',
        }),
    }

    simpanPelanggan(awal?.nama ?? null, baru)
    onSimpan?.(baru)

    toast(
      awal
        ? 'Data pelanggan berhasil diperbarui.'
        : 'Pelanggan berhasil ditambahkan.'
    )

    onClose()
  }

  return (
    <form onSubmit={simpan} noValidate>
      <Field label="Nama pelanggan" error={err.nama}>
        {a => (
          <input
            {...a}
            type="text"
            placeholder="Masukkan nama pelanggan"
            value={f.nama}
            onChange={e => ubah('nama', e.target.value)}
          />
        )}
      </Field>

      <Field label="Nomor telepon" error={err.hp}>
        {a => (
          <input
            {...a}
            type="tel"
            placeholder="Contoh: 0812 3456 7890"
            value={f.hp}
            onChange={e => ubah('hp', e.target.value)}
          />
        )}
      </Field>

      
<Field label="Alamat pelanggan" area>
  {a => (
    <textarea
      {...a}
      rows={3}
      placeholder="Masukkan alamat pelanggan"
      value={f.alamat}
      onChange={e => ubah('alamat', e.target.value)}
      style={{
        width: '100%',
        minHeight: '90px',
        padding: '12px',
        lineHeight: '1.5',
        boxSizing: 'border-box',
        resize: 'vertical',
        textAlign: 'left',
        verticalAlign: 'top',
      }}
    />
  )}
</Field>


      <div className="acts">
        <button
          type="button"
          className="btn"
          onClick={onClose}
        >
          Batal
        </button>

        <button type="submit" className="btn pr">
          {awal ? 'Simpan perubahan' : 'Simpan pelanggan'}
        </button>
      </div>
    </form>
  )
}
