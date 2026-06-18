import Link from 'next/link'

export default function Home() {
  return (
    <main style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0f0f0f' }}>
      <div style={{ textAlign: 'center', color: '#fff' }}>
        <h1 style={{ fontSize: 48, fontWeight: 500, marginBottom: 8, color: '#7B2FBE' }}>🎵 SoundMate</h1>
        <p style={{ fontSize: 18, color: '#888', marginBottom: 32 }}>Социальная сеть для музыкантов</p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
          <Link href="/register" style={{ background: '#7B2FBE', color: '#fff', padding: '12px 28px', borderRadius: 8, textDecoration: 'none', fontSize: 15 }}>
            Зарегистрироваться
          </Link>
          <Link href="/login" style={{ border: '1px solid #444', color: '#fff', padding: '12px 28px', borderRadius: 8, textDecoration: 'none', fontSize: 15 }}>
            Войти
          </Link>
        </div>
      </div>
    </main>
  )
}