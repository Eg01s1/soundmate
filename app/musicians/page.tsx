'use client'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

type Musician = {
  id: string
  full_name: string
  username: string
  role: string
  city: string
  bio: string
  genres: string[]
}

export default function Musicians() {
  const router = useRouter()
  const [musicians, setMusicians] = useState<Musician[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/login'); return }
      loadMusicians()
    }
    init()
  }, [])

  const loadMusicians = async () => {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false })
    setMusicians(data || [])
    setLoading(false)
  }

  const filtered = musicians.filter(m =>
    m.full_name?.toLowerCase().includes(search.toLowerCase()) ||
    m.role?.toLowerCase().includes(search.toLowerCase()) ||
    m.city?.toLowerCase().includes(search.toLowerCase())
  )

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

  return (
    <div style={{ minHeight: '100vh', background: '#0f0f0f', color: '#fff' }}>
      <nav style={nav}>
        <span style={{ fontSize: 18, fontWeight: 500, color: '#7B2FBE', flex: 1 }}>🎵 SoundMate</span>
        <button onClick={() => router.push('/feed')} style={{ ...btn, background: 'transparent', border: '1px solid #333' }}>Лента</button>
        <button onClick={() => router.push('/collabs')} style={{ ...btn, background: 'transparent', border: '1px solid #333' }}>Коллаборации</button>
        <button onClick={() => supabase.auth.signOut().then(() => router.push('/'))} style={{ ...btn, background: 'transparent', border: '1px solid #333' }}>Выйти</button>
      </nav>

      <div style={{ maxWidth: 700, margin: '0 auto', padding: 16 }}>
        <div style={{ marginBottom: 16 }}>
          <h2 style={{ fontSize: 20, fontWeight: 500, marginBottom: 12 }}>Музыканты</h2>
          <input
            style={{ width: '100%', background: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: 8, padding: '10px 14px', color: '#fff', fontSize: 14, fontFamily: 'inherit', outline: 'none' }}
            placeholder="🔍 Поиск по имени, роли или городу..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {loading && <p style={{ color: '#888', textAlign: 'center' }}>Загрузка...</p>}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 12 }}>
          {filtered.map(m => (
            <div key={m.id} style={{ background: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: 12, padding: 16, textAlign: 'center' }}>
              <div style={{ width: 56, height: 56, borderRadius: '50%', background: '#7B2FBE22', border: '1px solid #7B2FBE', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, margin: '0 auto 10px' }}>
                {m.full_name?.[0] || '?'}
              </div>
              <p style={{ fontSize: 14, fontWeight: 500, marginBottom: 4 }}>{m.full_name || 'Музыкант'}</p>
              {m.role && <p style={{ fontSize: 12, color: '#9B89F0', marginBottom: 4 }}>{m.role}</p>}
              {m.city && <p style={{ fontSize: 12, color: '#888', marginBottom: 8 }}>📍 {m.city}</p>}
              {m.bio && <p style={{ fontSize: 12, color: '#aaa', lineHeight: 1.5, marginBottom: 10 }}>{m.bio}</p>}
              {m.genres?.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, justifyContent: 'center', marginBottom: 10 }}>
                  {m.genres.map(g => (
                    <span key={g} style={{ background: '#EEEDFE22', color: '#9B89F0', fontSize: 11, padding: '2px 8px', borderRadius: 99 }}>{g}</span>
                  ))}
                </div>
              )}
              <button style={{ ...btn, width: '100%', fontSize: 12, padding: '7px' }}>Написать</button>
            </div>
          ))}
        </div>

        {!loading && filtered.length === 0 && (
          <div style={{ textAlign: 'center', padding: 40, color: '#888' }}>
            <p style={{ fontSize: 32, marginBottom: 8 }}>🎸</p>
            <p>Музыканты не найдены</p>
          </div>
        )}
      </div>
    </div>
  )
}
