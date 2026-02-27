import { Link, Outlet, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../stores/auth'

export default function Layout() {
  const logout = useAuthStore((state) => state.logout)
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header style={{
        background: 'white',
        borderBottom: '1px solid #e0e0e0',
        padding: '0 20px',
      }}>
        <div style={{
          maxWidth: 1200,
          margin: '0 auto',
          height: 60,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <Link to="/" style={{ fontSize: 20, fontWeight: 'bold', color: '#1a1a2e' }}>
            用户中心
          </Link>

          <nav style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
            <Link to="/" style={{ color: '#666' }}>首页</Link>
            <Link to="/profile" style={{ color: '#666' }}>个人资料</Link>
            <button
              onClick={handleLogout}
              style={{
                padding: '6px 16px',
                background: '#f0f0f0',
                border: 'none',
                borderRadius: 4,
                cursor: 'pointer'
              }}
            >
              退出
            </button>
          </nav>
        </div>
      </header>

      <main style={{ flex: 1, padding: 20 }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <Outlet />
        </div>
      </main>

      <footer style={{
        background: 'white',
        borderTop: '1px solid #e0e0e0',
        padding: 20,
        textAlign: 'center',
        color: '#999',
        fontSize: 14
      }}>
        © 2024 用户中心. All rights reserved.
      </footer>
    </div>
  )
}
