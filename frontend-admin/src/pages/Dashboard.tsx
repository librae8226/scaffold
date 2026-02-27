export default function Dashboard() {
  return (
    <div>
      <h1 style={{ fontSize: 24, marginBottom: 20 }}>仪表盘</h1>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
        gap: 20
      }}>
        <div style={{
          background: 'white',
          padding: 20,
          borderRadius: 8,
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
        }}>
          <h3 style={{ color: '#666', fontSize: 14, marginBottom: 8 }}>总用户数</h3>
          <p style={{ fontSize: 32, fontWeight: 'bold' }}>--</p>
        </div>

        <div style={{
          background: 'white',
          padding: 20,
          borderRadius: 8,
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
        }}>
          <h3 style={{ color: '#666', fontSize: 14, marginBottom: 8 }}>活跃用户</h3>
          <p style={{ fontSize: 32, fontWeight: 'bold' }}>--</p>
        </div>

        <div style={{
          background: 'white',
          padding: 20,
          borderRadius: 8,
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
        }}>
          <h3 style={{ color: '#666', fontSize: 14, marginBottom: 8 }}>今日访问</h3>
          <p style={{ fontSize: 32, fontWeight: 'bold' }}>--</p>
        </div>
      </div>
    </div>
  )
}
