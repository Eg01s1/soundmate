'use client'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

type Post = {
  id: string
  text: string
  genres: string[]
  likes: number
  created_at: string
  profiles: { full_name: string; role: string; username: string }
}

export default function Feed() {
  const router = useRouter()
  const [posts, setPosts] = useState<Post[]>([])
  const [newPost, setNewPost] = useState('')
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<any>(null)

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/login'); return }
      setUser(user)
      const { data: prof } = await supabase.from('profiles').select('*').eq('id', user.id).single()
      setProfile(prof)
      loadPosts()
    }
    init()
  }, [])

  const loadPosts = async () => {
    const { data } = await supabase.from('posts').select('*, profiles(full_name, role, username)').order('created_at', { ascending: false })
    setPosts(data || [])
    setLoading(false)
  }

  const addPost = async () => {
    if (!newPost.trim() || !user) return
    await supabase.from('posts').insert({ user_id: user.id, text: newPost.trim(), genres: [], likes: 0 })
    setNewPost('')
    loadPosts()
  }

  const likePost = async (post: Post) => {
    await supabase.from('posts').update({ likes: post.likes + 1 }).eq('id', post.id)
    loadPosts()
  }

  const logout = async () => {
    await supabase.auth.signOut()
    router.push('/')
  }

  const nav = { background: '#1a1a1a', borderBottom: '1px solid #2a2a2a', padding: '0 20px', display: 'flex', alignItems: 'center', gap: 16, height: 48, position: 'sticky' as const, top: 0, zIndex: 10 }
  const card = { background: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: 12, padding: 16, marginBottom: 10 }
  const btn = { background: '#7B2FBE', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 16px', fontSize: 13, cursor: 'pointer', fontFamily: 'inherit' }

  return (
    <div style={{ minHeight: '100vh', background: '#0f0f0f', color: '#fff' }}>
      <nav style={nav}>
        <span style={{ fontSize: 18, fontWeight: 500, color: '#7B2FBE', flex: 1 }}>🎵 SoundMate</span>
        <button onClick={() => router.push('/collabs')} style={{ ...btn, background: 'transparent', border: '1px solid #333' }}>Коллаборации</button>
        <button onClick={() => router.push('/musicians')} style={{ ...btn, background: 'transparent', border: '1px solid #333' }}>Музыканты</button>
        <button onClick={logout} style={{ ...btn, background: 'transparent', border: '1px solid #333' }}>Выйти</button>
      </nav>

      <div style={{ maxWidth: 600, margin: '0 auto', padding: 16 }}>
        <div style={card}>
          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
            <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#7B2FBE', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, flexShrink: 0 }}>
              {profile?.full_name?.[0] || '?'}
            </div>
            <div style={{ flex: 1 }}>
              <textarea
                value={newPost}
                onChange={e => setNewPost(e.target.value)}
                placeholder="Поделитесь треком, идеей или найдите коллегу..."
                style={{ width: '100%', background: '#0f0f0f', border: '1px solid #2a2a2a', borderRadius: 8, padding: '10px 12px', color: '#fff', fontSize: 14, fontFamily: 'inherit', outline: 'none', resize: 'none', marginBottom: 8 }}
                rows={2}
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button onClick={addPost} style={btn}>Опубликовать</button>
              </div>
            </div>
          </div>
        </div>

        {loading && <p style={{ color: '#888', textAlign: 'center' }}>Загрузка...</p>}

        {posts.map(post => (
          <div key={post.id} style={card}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <div style={{ width: 40, height: 40, borderRadius: '50%', background: '#7B2FBE22', border: '1px solid #7B2FBE', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15 }}>
                {post.profiles?.full_name?.[0] || '?'}
              </div>
              <div>
                <p style={{ fontSize: 14, fontWeight: 500 }}>{post.profiles?.full_name || 'Музыкант'}</p>
                <p style={{ fontSize: 12, color: '#888' }}>{post.profiles?.role || ''}</p>
              </div>
            </div>
            <p style={{ fontSize: 14, lineHeight: 1.6, marginBottom: 12 }}>{post.text}</p>
            <div style={{ display: 'flex', gap: 8, borderTop: '1px solid #2a2a2a', paddingTop: 8 }}>
              <button onClick={() => likePost(post)} style={{ ...btn, background: 'transparent', border: 'none', color: '#888', fontSize: 13 }}>
                ♥ {post.likes}
              </button>
            </div>
          </div>
        ))}

        {!loading && posts.length === 0 && (
          <div style={{ textAlign: 'center', padding: 40, color: '#888' }}>
            <p style={{ fontSize: 32, marginBottom: 8 }}>🎵</p>
            <p>Пока нет постов. Будь первым!</p>
          </div>
        )}
      </div>
    </div>
  )
}