# 全栈脚手架

通用前后台全栈脚手架，包含：

- **后端 API** — FastAPI + SQLAlchemy 2.0 (async) + PostgreSQL
- **管理后台** — React + TypeScript + Vite（前台服务，监听 0.0.0.0）
- **用户前台** — React + TypeScript + Vite（前台服务，监听 0.0.0.0）
- **Docker Compose** 一键启动

## 端口规划

| 服务 | 配置变量 | 默认值 | 绑定地址 |
|------|----------|--------|----------|
| 管理后台 | `ADMIN_PORT` | `5173` | `0.0.0.0`（所有网卡） |
| 用户前台 | `PORTAL_PORT` | `5174` | `0.0.0.0`（所有网卡） |
| 后端 API | `BACKEND_PORT` | `8000` | `127.0.0.1`（仅本机） |
| PostgreSQL | — | — | 不暴露主机端口 |

所有端口均在 `.env` 中集中配置，修改后重启即生效。
如需从外部访问后端 API，通过 Nginx 反代，而非直接修改绑定地址。

## 快速开始

### 1. 初始化

```bash
# 复制环境配置
cp .env.example .env

# 按需修改 .env（至少替换 SECRET_KEY）
# python -c "import secrets; print(secrets.token_hex(32))"
```

### 2. 启动服务

```bash
make up

# 初次运行：建表 + 初始化管理员
make migrate
make seed
```

### 3. 访问地址

| 服务 | 地址 |
|------|------|
| 管理后台 | http://localhost:5173 |
| 用户前台 | http://localhost:5174 |
| API 文档 (Swagger) | http://localhost:8000/docs |
| 健康检查 | http://localhost:8000/health |

默认管理员账号：`admin@example.com` / `admin123`（首次登录后请修改）

## 项目结构

```
scaffold/
├── backend/                 # 后端服务 (FastAPI)
│   ├── app/
│   │   ├── api/            # 路由层 (auth.py, users.py, deps.py)
│   │   ├── core/           # 配置、数据库连接、JWT 安全
│   │   ├── models/         # SQLAlchemy ORM 模型
│   │   └── main.py         # FastAPI 应用入口 + 中间件
│   ├── alembic/            # 数据库迁移
│   ├── scripts/            # 工具脚本 (seed.py)
│   ├── pyproject.toml      # Python 依赖
│   └── Dockerfile
├── frontend-admin/          # 管理后台 (React)
│   ├── src/
│   │   ├── api/            # Axios 客户端
│   │   ├── components/     # 公共组件
│   │   ├── pages/          # 页面组件
│   │   ├── stores/         # Zustand 状态
│   │   └── types/          # TypeScript 类型
│   ├── vite.config.ts
│   └── Dockerfile
├── frontend-portal/         # 用户前台 (React)
│   └── ...                 # 同 frontend-admin 结构
├── docker-compose.yml
├── Makefile
├── .env.example
└── CLAUDE.md               # AI 开发指南
```

## 常用命令

```bash
make up             # 启动所有服务
make down           # 停止所有服务
make restart        # 重启服务
make build          # 重新构建镜像
make logs           # 查看实时日志
make migrate        # 运行数据库迁移
make seed           # 初始化管理员账号
make test           # 运行后端测试
make clean          # 清理容器、卷、本地依赖
make shell-backend  # 进入后端容器 shell
```

## 开发指南

### 后端本地开发

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -e ".[dev]"

# 需要先启动 postgres 容器
docker compose up -d postgres

# 运行开发服务器
uvicorn app.main:app --reload

# 创建迁移
alembic revision --autogenerate -m "add xxx table"
alembic upgrade head
```

### 前端本地开发

```bash
cd frontend-admin  # 或 frontend-portal
npm install
npm run dev        # 默认监听 0.0.0.0
```

### 添加新 API 模块

1. `backend/app/models/` — 新建 SQLAlchemy 模型
2. `backend/app/models/__init__.py` — 导出新模型
3. `backend/app/api/` — 新建路由文件
4. `backend/app/main.py` — 注册路由 (`app.include_router(...)`)
5. 生成并运行迁移

### 添加前端页面

1. `frontend-xxx/src/pages/` — 新建页面组件
2. `frontend-xxx/src/App.tsx` — 添加路由
3. `frontend-xxx/src/api/client.ts` — 添加 API 调用函数

## 技术栈

| 层 | 技术 |
|----|------|
| 后端框架 | FastAPI 0.115+ |
| ORM | SQLAlchemy 2.0 (asyncio) |
| 数据库 | PostgreSQL 16 |
| 迁移 | Alembic |
| 认证 | JWT (python-jose) + bcrypt |
| 前端框架 | React 18 + TypeScript |
| 构建工具 | Vite 6 |
| 路由 | React Router 7 |
| 数据获取 | TanStack Query 5 |
| 状态管理 | Zustand 5 |
| HTTP 客户端 | Axios |

## 生产部署注意事项

1. 在 `.env` 中设置强 `SECRET_KEY`
2. 修改 `ENVIRONMENT=production`
3. 设置 `ALLOWED_ORIGINS` 为实际域名
4. 修改默认数据库密码 `DB_PASSWORD`
5. 前置 Nginx 做反代 + HTTPS
6. 考虑将后端也通过 Nginx 暴露，而非直接映射主机端口

## License

MIT
