'use client'
import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function Register() {
  const router = useRouter()
  const [form, setForm] = useState({ email: '', password: '', full_name: '', username: '', role: '', city: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    const { data, error: signUpError } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
    })
    if (signUpError) { setError(signUpError.message); setLoading(false); return }
    if (data.user) {
      await supabase.from('profiles').insert({
        id: data.user.id,
        full_name: form.full_name,
        username: form.username,
        role: form.role,
        city: form.city,
      })
    }
    router.push('/feed')
  }

  const inp = { width: '100%', padding: '10px 12px', borderRadius: 8, border: '1px solid #333', background: '#1a1a1a', color: '#fff', fontSize: 14, fontFamily: 'inherit', outline: 'none', marginBottom: 10 } as React.CSSProperties

  return (
    <main style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0f0f0f' }}>
      <div style={{ width: 380, padding: 32, background: '#1a1a1a', borderRadius: 16, border: '1px solid #2a2a2a' }}>
        <h1 style={{ color: '#7B2FBE', fontSize: 24, fontWeight: 500, marginBottom: 4 }}>🎵 SoundMate</h1>
        <p style={{ color: '#888', fontSize: 14, marginBottom: 24 }}>Создай аккаунт музыканта</p>
        {error && <p style={{ color: '#ff4444', fontSize: 13, marginBottom: 12 }}>{error}</p>}
        <form onSubmit={handleSubmit}>
          <input style={inp} placeholder="Имя и фамилия" value={form.full_name} onChange={e => setForm({...form, full_name: e.target.value})} required />
          <input style={inp} placeholder="Имя пользователя (@username)" value={form.username} onChange={e => setForm({...form, username: e.target.value})} required />
          <input style={inp} placeholder="Email" type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
          <input style={inp} placeholder="Пароль" type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} required />
          <input style={inp} placeholder="Роль (Гитарист, Вокалист...)" value={form.role} onChange={e => setForm({...form, role: e.target.value})} />
          <input style={inp} placeholder="Город" value={form.city} onChange={e => setForm({...form, city: e.target.value})} />
          <button type="submit" disabled={loading} style={{ width: '100%', background: '#7B2FBE', color: '#fff', border: 'none', borderRadius: 8, padding: '12px', fontSize: 15, cursor: 'pointer', fontFamily: 'inherit' }}>
            {loading ? 'Создаём аккаунт...' : 'Зарегистрироваться'}
          </button>
        </form>
        <p style={{ color: '#888', fontSize: 13, textAlign: 'center', marginTop: 16 }}>
          Уже есть аккаунт? <Link href="/login" style={{ color: '#7B2FBE' }}>Войти</Link>
        </p>
      </div>
    </main>
  )
}