import { useQuery } from '@tanstack/react-query'
import { apiClient } from '../api/client'
import type { User } from '../types'

export default function Users() {
  const { data: users, isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const response = await apiClient.get('/users')
      return response.data as User[]
    },
  })

  if (isLoading) {
    return <div>加载中...</div>
  }

  return (
    <div>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20
      }}>
        <h1 style={{ fontSize: 24 }}>用户管理</h1>
        <button style={{
          padding: '8px 16px',
          background: '#1a1a2e',
          color: 'white',
          border: 'none',
          borderRadius: 4
        }}>
          新建用户
        </button>
      </div>

      <div style={{
        background: 'white',
        borderRadius: 8,
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
      }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #eee' }}>
              <th style={{ padding: '16px', textAlign: 'left', fontSize: 14, color: '#666' }}>ID</th>
              <th style={{ padding: '16px', textAlign: 'left', fontSize: 14, color: '#666' }}>邮箱</th>
              <th style={{ padding: '16px', textAlign: 'left', fontSize: 14, color: '#666' }}>姓名</th>
              <th style={{ padding: '16px', textAlign: 'left', fontSize: 14, color: '#666' }}>角色</th>
              <th style={{ padding: '16px', textAlign: 'left', fontSize: 14, color: '#666' }}>状态</th>
            </tr>
          </thead>
          <tbody>
            {users?.map((user) => (
              <tr key={user.id} style={{ borderBottom: '1px solid #eee' }}>
                <td style={{ padding: '16px', fontSize: 14 }}>{user.id}</td>
                <td style={{ padding: '16px', fontSize: 14 }}>{user.email}</td>
                <td style={{ padding: '16px', fontSize: 14 }}>{user.name}</td>
                <td style={{ padding: '16px', fontSize: 14 }}>
                  {user.role === 1 ? '管理员' : '用户'}
                </td>
                <td style={{ padding: '16px', fontSize: 14 }}>
                  <span style={{
                    padding: '4px 12px',
                    borderRadius: 12,
                    fontSize: 12,
                    background: user.is_active ? '#e8f5e9' : '#ffebee',
                    color: user.is_active ? '#2e7d32' : '#c62828'
                  }}>
                    {user.is_active ? '启用' : '禁用'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
