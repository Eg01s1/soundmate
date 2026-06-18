'use client'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

type Collab = {
  id: string
  needed: string
  city: string
  genres: string[]
  description: string
  applicants: number
  profiles: { full_name: string; role: string }
}

export default function Collabs() {
  const router = useRouter()
  const [collabs, setCollabs] = useState<Collab[]>([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<any>(null)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ needed: '', city: '', description: '', genres: '' })

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/login'); return }
      setUser(user)
      loadCollabs()
    }
    init()
  }, [])

  const loadCollabs = async () => {
    const { data } = await supabase
      .from('collabs')
      .select('*, profiles(full_name, role)')
      .order('created_at', { ascending: false })
    setCollabs(data || [])
    setLoading(false)
  }

  const addCollab = async () => {
    if (!form.needed.trim() || !user) return
    await supabase.from('collabs').insert({
      user_id: user.id,
      needed: form.needed,
      city: form.city,
      description: form.description,
      genres: form.genres.split(',').map((g: string) => g.trim()).filter(Boolean),
      applicants: 0,
    })
    setForm({ needed: '', city: '', description: '', genres: '' })
    setShowForm(false)
    loadCollabs()
  }

  const apply = async (collab: Collab) => {
    await supabase.from('collabs').update({ applicants: collab.applicants + 1 }).eq('id', collab.id)
    loadCollabs()
  }

  const nav: React.CSSProperties = {
    background: '#1a1a1a',
    borderBottom: '1px solid #2a2a2a',
    padding: '0 20px',
    display: 'flex',
    alignItems: 'center',
    gap: 16,
    height: 48,
    position: 'sticky',
    top: 0,
    zIndex: 10,
  }
  const card: React.CSSProperties = {
    background: '#1a1a1a',
    border: '1px solid #2a2a2a',
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
  }
  const btn: React.CSSProperties = {
    background: '#7B2FBE',
    color: '#fff',
    border: 'none',
    borderRadius: 8,
    padding: '8px 16px',
    fontSize: 13,
    cursor: 'pointer',
    fontFamily: 'inherit',
  }
  const inp: React.CSSProperties = {
    width: '100%',
    background: '#0f0f0f',
    border: '1px solid #2a2a2a',
    borderRadius: 8,
    padding: '10px 12px',
    color: '#fff',
    fontSize: 14,
    fontFamily: 'inherit',
    outline: 'none',
    marginBottom: 10,
  }

  return (
    <div style={{ minHeight: '100vh', background: '#0f0f0f', color: '#fff' }}>
      <nav style={nav}>
        <span style={{ fontSize: 18, fontWeight: 500, color: '#7B2FBE', flex: 1 }}>🎵 SoundMate</span>
        <button onClick={() => router.push('/feed')} style={{ ...btn, background: 'transparent', border: '1px solid #333' }}>Лента</button>
        <button onClick={() => router.push('/musicians')} style={{ ...btn, background: 'transparent', border: '1px solid #333' }}>Музыканты</button>
        <button onClick={() => supabase.auth.signOut().then(() => router.push('/'))} style={{ ...btn, background: 'transparent', border: '1px solid #333' }}>Выйти</button>
      </nav>

      <div style={{ maxWidth: 600, margin: '0 auto', padding: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h2 style={{ fontSize: 20, fontWeight: 500 }}>Коллаборации</h2>
          <button onClick={() => setShowForm(!showForm)} style={btn}>+ Создать объявление</button>
        </div>

        {showForm && (
          <div style={card}>
            <p style={{ fontSize: 15, fontWeight: 500, marginBottom: 12 }}>Новое объявление</p>
            <input
              style={inp}
              placeholder="Кто нужен (Барабанщик, Вокалист...)"
              value={form.needed}
              onChange={e => setForm({ ...form, needed: e.target.value })}
            />
            <input
              style={inp}
              placeholder="Город (или Онлайн)"
              value={form.city}
              onChange={e => setForm({ ...form, city: e.target.value })}
            />
            <input
              style={inp}
              placeholder="Жанры через запятую (Рок, Джаз...)"
              value={form.genres}
              onChange={e => setForm({ ...form, genres: e.target.value })}
            />
            <textarea
              style={{ ...inp, resize: 'none' }}
              placeholder="Описание — расскажи о проекте"
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              rows={3}
            />
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button onClick={() => setShowForm(false)} style={{ ...btn, background: 'transparent', border: '1px solid #333' }}>Отмена</button>
              <button onClick={addCollab} style={btn}>Опубликовать</button>
            </div>
          </div>
        )}

        {loading && <p style={{ color: '#888', textAlign: 'center' }}>Загрузка...</p>}

        {collabs.map(c => (
          <div key={c.id} style={card}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 10 }}>
              <div>
                <p style={{ fontSize: 14, fontWeight: 500 }}>{c.profiles?.full_name || 'Музыкант'}</p>
                <p style={{ fontSize: 12, color: '#888' }}>{c.profiles?.role || ''}</p>
              </div>
              <span style={{ background: '#7B2FBE22', color: '#7B2FBE', fontSize: 12, padding: '3px 10px', borderRadius: 99 }}>
                Ищу: {c.needed}
              </span>
            </div>
            {c.city && (
              <p style={{ fontSize: 12, color: '#888', marginBottom: 6 }}>📍 {c.city}</p>
            )}
            {c.genres?.length > 0 && (
              <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginBottom: 8 }}>
                {c.genres.map(g => (
                  <span key={g} style={{ background: '#EEEDFE22', color: '#9B89F0', fontSize: 11, padding: '2px 8px', borderRadius: 99 }}>{g}</span>
                ))}
              </div>
            )}
            <p style={{ fontSize: 13, color: '#aaa', lineHeight: 1.6, marginBottom: 12 }}>{c.description}</p>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid #2a2a2a', paddingTop: 10 }}>
              <span style={{ fontSize: 12, color: '#888' }}>👥 {c.applicants} откликов</span>
              <button onClick={() => apply(c)} style={btn}>Откликнуться</button>
            </div>
          </div>
        ))}

        {!loading && collabs.length === 0 && (
          <div style={{ textAlign: 'center', padding: 40, color: '#888' }}>
            <p style={{ fontSize: 32, marginBottom: 8 }}>🤝</p>
            <p>Пока нет объявлений. Создай первое!</p>
          </div>
        )}
      </div>
    </div>
  )
}
