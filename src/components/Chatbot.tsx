import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { Bot, MessageCircle, Send, X } from 'lucide-react'
import { useStore } from '../store'

type ChatMessage = { role: 'user' | 'model'; text: string }

const saran = ['Berapa harga layanan laundry?', 'Jam buka Amanah Laundry?', 'Bagaimana cara memesan?']

export default function Chatbot() {
  const { layanan } = useStore()
  const [buka, setBuka] = useState(false)
  const [pesan, setPesan] = useState('')
  const [riwayat, setRiwayat] = useState<ChatMessage[]>([])
  const [memuat, setMemuat] = useState(false)
  const [error, setError] = useState('')
  const daftarRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    daftarRef.current?.scrollTo({ top: daftarRef.current.scrollHeight, behavior: 'smooth' })
  }, [riwayat, memuat, error, buka])

  async function kirim(teks = pesan) {
    const pertanyaan = teks.trim()
    if (!pertanyaan || memuat) return

    const berikutnya: ChatMessage[] = [...riwayat, { role: 'user' as const, text: pertanyaan }].slice(-12)
    setRiwayat(berikutnya)
    setPesan('')
    setError('')
    setMemuat(true)

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: berikutnya,
          services: layanan.map(item => ({
            name: item.nama,
            price: item.harga,
            unit: item.satuan,
            hours: item.jam,
          })),
        }),
      })
      const data: unknown = await response.json()
      if (!response.ok) {
        const detail = typeof data === 'object' && data !== null && 'error' in data
          ? String(data.error)
          : 'Chatbot belum dapat menjawab. Silakan coba lagi.'
        throw new Error(detail)
      }
      if (typeof data !== 'object' || data === null || !('reply' in data)) {
        throw new Error('Respons chatbot tidak valid. Silakan coba lagi.')
      }
      const reply = data.reply
      if (typeof reply !== 'string') throw new Error('Respons chatbot tidak valid. Silakan coba lagi.')
      setRiwayat(current => [...current, { role: 'model' as const, text: reply }].slice(-12))
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Terjadi kesalahan. Silakan coba lagi.')
    } finally {
      setMemuat(false)
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void kirim()
  }

  function handleInputKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      void kirim()
    }
  }

  return (
    <div className="chatbot">
      {buka && (
        <section className="chat-panel" aria-label="Chatbot Amanah Laundry">
          <header className="chat-header">
            <div className="chat-avatar"><Bot aria-hidden="true" /></div>
            <div className="chat-heading">
              <b>Amanah Assistant</b>
              <span><i /> Siap membantu</span>
            </div>
            <button type="button" className="chat-close" onClick={() => setBuka(false)} aria-label="Tutup chat">
              <X />
            </button>
          </header>

          <div className="chat-messages" ref={daftarRef} role="log" aria-live="polite" aria-relevant="additions">
            <div className="chat-bubble chat-bot">
              Halo! Saya asisten Amanah Laundry. Ada yang bisa saya bantu seputar layanan dan laundry?
            </div>
            {riwayat.map((item, index) => (
              <div className={`chat-bubble ${item.role === 'user' ? 'chat-user' : 'chat-bot'}`} key={`${index}-${item.role}`}>
                {item.text}
              </div>
            ))}
            {memuat && (
              <div className="chat-bubble chat-bot chat-typing" aria-label="Chatbot sedang mengetik">
                <i /><i /><i />
              </div>
            )}
            {error && <p className="chat-error" role="alert">{error}</p>}
            {riwayat.length === 0 && (
              <div className="chat-suggestions" aria-label="Pertanyaan yang disarankan">
                {saran.map(item => (
                  <button type="button" key={item} onClick={() => void kirim(item)} disabled={memuat}>
                    {item}
                  </button>
                ))}
              </div>
            )}
          </div>

          <form className="chat-compose" onSubmit={handleSubmit}>
            <textarea
              aria-label="Tulis pesan"
              placeholder="Tulis pesan..."
              value={pesan}
              onChange={event => setPesan(event.target.value)}
              onKeyDown={handleInputKeyDown}
              maxLength={1200}
              rows={1}
              disabled={memuat}
            />
            <button type="submit" aria-label="Kirim pesan" disabled={!pesan.trim() || memuat}>
              <Send />
            </button>
          </form>
          <p className="chat-footnote">AI bisa keliru. Konfirmasi detail pesanan melalui WhatsApp.</p>
        </section>
      )}
      <button
        type="button"
        className={`chat-launcher ${buka ? 'is-open' : ''}`}
        onClick={() => setBuka(value => !value)}
        aria-label={buka ? 'Tutup chatbot' : 'Buka chatbot'}
        aria-expanded={buka}
      >
        {buka ? <X /> : <MessageCircle />}
        {!buka && <span>Chat dengan bot kami</span>}
      </button>
    </div>
  )
}
