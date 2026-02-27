export default function Home() {
  return (
    <div>
      <h1 style={{ fontSize: 28, marginBottom: 16 }}>欢迎回来</h1>
      <p style={{ color: '#666', marginBottom: 32 }}>这是您的个人中心首页。</p>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: 20
      }}>
        <div style={{
          background: 'white',
          padding: 24,
          borderRadius: 8,
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
        }}>
          <h3 style={{ fontSize: 18, marginBottom: 12 }}>快捷入口</h3>
          <p style={{ color: '#666', fontSize: 14 }}>查看您的个人信息和账户设置。</p>
        </div>

        <div style={{
          background: 'white',
          padding: 24,
          borderRadius: 8,
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
        }}>
          <h3 style={{ fontSize: 18, marginBottom: 12 }}>系统通知</h3>
          <p style={{ color: '#666', fontSize: 14 }}>暂无新消息</p>
        </div>
      </div>
    </div>
  )
}
