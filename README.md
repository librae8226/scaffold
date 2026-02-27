# 全栈脚手架

通用的前后台系统脚手架，包含：
- 后端 API (FastAPI + SQLAlchemy + PostgreSQL)
- 管理后台前端 (React + TypeScript + Vite)
- 用户前台前端 (React + TypeScript + Vite)
- Docker 部署支持

## 快速开始

### 1. 克隆后初始化

```bash
cd scaffold

# 复制环境配置
cp .env.example .env

# 启动所有服务
docker compose up -d

# 运行数据库迁移
docker compose exec backend alembic upgrade head

# 初始化管理员账号
docker compose exec backend python -m scripts.seed
```

### 2. 访问服务

| 服务 | 地址 | 说明 |
|------|------|------|
| 管理后台 | http://localhost:55173 | 管理员账号: admin@example.com / admin123 |
| 用户前台 | http://localhost:55174 | 使用管理员账号登录 |
| API 文档 | http://localhost:58000/docs | Swagger UI |
| 后端 API | http://localhost:58000 | REST API |

## 项目结构

```
scaffold/
├── backend/                 # 后端服务 (FastAPI)
│   ├── app/
│   │   ├── api/            # API 路由
│   │   ├── core/           # 核心配置、数据库、安全
│   │   ├── models/         # SQLAlchemy 模型
│   │   └── main.py         # 应用入口
│   ├── alembic/            # 数据库迁移
│   ├── scripts/            # 脚本工具
│   └── Dockerfile
├── frontend-admin/          # 管理后台 (React)
│   ├── src/
│   │   ├── api/            # API 客户端
│   │   ├── components/     # 组件
│   │   ├── pages/          # 页面
│   │   ├── stores/         # 状态管理 (Zustand)
│   │   └── types/          # TypeScript 类型
│   └── Dockerfile
├── frontend-portal/         # 用户前台 (React)
│   ├── src/
│   │   └── ...
│   └── Dockerfile
├── docker-compose.yml       # Docker Compose 配置
├── Makefile                # 常用命令
└── .env.example            # 环境变量示例
```

## 常用命令

```bash
# 使用 Makefile
make up          # 启动所有服务
make down        # 停止所有服务
make restart     # 重启服务
make logs        # 查看日志
make migrate     # 运行数据库迁移
make seed        # 初始化数据
make test        # 运行测试
make clean       # 清理容器和数据

# 直接操作 Docker

docker compose up -d              # 后台启动
docker compose down               # 停止
docker compose restart backend    # 重启后端
docker compose logs -f backend    # 查看后端日志
```

## 开发指南

### 后端开发

```bash
cd backend

# 创建虚拟环境
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate

# 安装依赖
pip install -e ".[dev]"

# 运行开发服务器
uvicorn app.main:app --reload

# 创建数据库迁移
alembic revision --autogenerate -m "migration message"
alembic upgrade head
```

### 前端开发

```bash
cd frontend-admin  # 或 frontend-portal

# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建
npm run build
```

## 技术栈

### 后端
- **FastAPI**: 高性能 Web 框架
- **SQLAlchemy 2.0**: ORM (异步支持)
- **PostgreSQL**: 数据库
- **Alembic**: 数据库迁移
- **Pydantic**: 数据验证
- **JWT**: 身份认证
- **bcrypt**: 密码哈希

### 前端
- **React 18**: UI 框架
- **TypeScript**: 类型安全
- **Vite**: 构建工具
- **React Router**: 路由
- **TanStack Query**: 数据获取
- **Zustand**: 状态管理
- **Axios**: HTTP 客户端

## 扩展指南

### 添加新 API 端点

1. 在 `backend/app/models/` 创建模型
2. 在 `backend/app/api/` 创建路由
3. 在 `backend/app/main.py` 注册路由
4. 生成并运行数据库迁移

### 添加前端页面

1. 在 `frontend-xxx/src/pages/` 创建页面组件
2. 在 `frontend-xxx/src/App.tsx` 添加路由
3. 在 `frontend-xxx/src/api/client.ts` 添加 API 调用

## 生产部署

1. 修改 `.env` 中的配置
2. 设置强密码的 `SECRET_KEY`
3. 使用生产级数据库
4. 配置反向代理 (nginx)
5. 启用 HTTPS

```bash
# 生产构建
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d
```

## License

MIT
