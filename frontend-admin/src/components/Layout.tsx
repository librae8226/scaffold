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
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <aside style={{ width: 200, background: '#1a1a2e', color: 'white' }}>
        <div style={{ padding: '20px', borderBottom: '1px solid #333' }}>
          <h1 style={{ fontSize: 18 }}>管理后台</h1>
        </div>
        <nav style={{ padding: '10px 0' }}>
          <Link to="/" style={{ display: 'block', padding: '12px 20px', color: 'white' }}>
            仪表盘
          </Link>
          <Link to="/users" style={{ display: 'block', padding: '12px 20px', color: 'white' }}>
            用户管理
          </Link>
        </nav>
      </aside>

      <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <header style={{
          background: 'white',
          padding: '15px 20px',
          borderBottom: '1px solid #e0e0e0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <span style={{ color: '#666' }}>欢迎回来</span>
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
        </header>

        <div style={{ flex: 1, padding: 20 }}>
          <Outlet />
        </div>
      </main>
    </div>
  )
}
