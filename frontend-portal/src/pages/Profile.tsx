import { useQuery } from '@tanstack/react-query'
import { apiClient } from '../api/client'
import type { User } from '../types'

export default function Profile() {
  const { data: user, isLoading } = useQuery({
    queryKey: ['me'],
    queryFn: async () => {
      const response = await apiClient.get('/auth/me')
      return response.data as User
    },
  })

  if (isLoading) {
    return <div>加载中...</div>
  }

  return (
    <div>
      <h1 style={{ fontSize: 24, marginBottom: 24 }}>个人资料</h1>

      <div style={{
        background: 'white',
        padding: 24,
        borderRadius: 8,
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        maxWidth: 600
      }}>
        <div style={{ marginBottom: 20 }}>
          <label style={{
            display: 'block',
            marginBottom: 8,
            fontSize: 14,
            color: '#666'
          }}>
            用户ID
          </label>
          <div style={{
            padding: '10px 12px',
            background: '#f5f5f5',
            borderRadius: 4,
            fontSize: 14
          }}>
            {user?.id}
          </div>
        </div>

        <div style={{ marginBottom: 20 }}>
          <label style={{
            display: 'block',
            marginBottom: 8,
            fontSize: 14,
            color: '#666'
          }}>
            邮箱
          </label>
          <div style={{
            padding: '10px 12px',
            background: '#f5f5f5',
            borderRadius: 4,
            fontSize: 14
          }}>
            {user?.email}
          </div>
        </div>

        <div style={{ marginBottom: 20 }}>
          <label style={{
            display: 'block',
            marginBottom: 8,
            fontSize: 14,
            color: '#666'
          }}>
            姓名
          </label>
          <div style={{
            padding: '10px 12px',
            background: '#f5f5f5',
            borderRadius: 4,
            fontSize: 14
          }}>
            {user?.name}
          </div>
        </div>
      </div>
    </div>
  )
}
