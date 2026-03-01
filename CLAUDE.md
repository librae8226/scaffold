# CLAUDE.md — AI 开发指南

本文件为 AI（Claude Code）在此项目上进行开发、维护和部署的指导规范。

---

## 项目概览

全栈脚手架，三个 Docker 服务：

| 服务 | 目录 | 技术 | 主机端口 |
|------|------|------|----------|
| backend | `backend/` | FastAPI + PostgreSQL | `127.0.0.1:8000` |
| frontend-admin | `frontend-admin/` | React + Vite | `0.0.0.0:5173` |
| frontend-portal | `frontend-portal/` | React + Vite | `0.0.0.0:5174` |
| postgres | — | PostgreSQL 16 | 不暴露主机端口 |

---

## 架构约定

### 后端

- **路由**: `backend/app/api/` — 每个业务域一个文件；在 `main.py` 用 `app.include_router()` 注册，prefix 统一为 `/api/v1`
- **模型**: `backend/app/models/` — 继承 `Base + TimestampMixin + SoftDeleteMixin`；新模型必须在 `__init__.py` 导出
- **依赖注入**: `backend/app/api/deps.py` — `DBSession`、`CurrentUser`、`CurrentAdmin` 三个类型别名
- **配置**: 所有配置通过 `backend/app/core/config.py` 的 `settings` 对象读取；不得在代码中硬编码密钥或连接字符串
- **删除**: 使用软删除（`soft_delete()` 方法），不做物理删除
- **角色**: `role=1` 管理员，`role=2` 普通用户

### 前端

- **API 调用**: 通过 `src/api/client.ts` 的 `apiClient`（Axios），token 自动注入，401 自动跳转 `/login`
- **状态**: 认证状态在 `src/stores/auth.ts`（Zustand）
- **类型**: 公共类型定义在 `src/types/index.ts`

### 网络访问规则

- **前台服务**（frontend-admin、frontend-portal）: 绑定 `0.0.0.0`，局域网/外网均可访问
- **后端 API**: 绑定 `127.0.0.1`，仅本机 localhost 访问
- **数据库**: 不暴露主机端口，仅 Docker 内网

---

## 标准开发流程

### 新增后端功能（以新增 `products` 模块为例）

```bash
# 1. 创建模型
# backend/app/models/product.py
# 继承 Base, TimestampMixin, SoftDeleteMixin

# 2. 在 __init__.py 导出
# from app.models.product import Product

# 3. 生成迁移
make shell-backend
alembic revision --autogenerate -m "add products table"
alembic upgrade head

# 4. 创建路由
# backend/app/api/products.py

# 5. 注册路由 (backend/app/main.py)
# app.include_router(products.router, prefix="/api/v1")
```

### 数据库迁移

```bash
make migrate          # 应用所有待执行迁移
make shell-backend    # 进入容器后手动操作
# alembic revision --autogenerate -m "描述"
# alembic upgrade head
# alembic downgrade -1
```

### 重建服务

```bash
make build    # 重新 build 所有镜像
make up       # 启动（已在运行则 no-op）
make restart  # 重启（不重建）
```

---

## 环境变量（`.env`）

所有配置集中在项目根目录的 `.env`（模板：`.env.example`），docker-compose 和 Vite 均从此文件读取。

| 变量 | 说明 | 默认值 |
|------|------|--------|
| `ADMIN_PORT` | 管理后台端口（0.0.0.0） | `5173` |
| `PORTAL_PORT` | 用户前台端口（0.0.0.0） | `5174` |
| `BACKEND_PORT` | 后端 API 端口（127.0.0.1） | `8000` |
| `DB_USER` | 数据库用户 | `app` |
| `DB_PASSWORD` | 数据库密码 | `app_secret` |
| `DB_NAME` | 数据库名 | `appdb` |
| `ENVIRONMENT` | `development` / `production` | `development` |
| `SECRET_KEY` | JWT 签名密钥 | ⚠️ 必须修改 |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Token 有效期（分钟） | `10080`（7天） |
| `ALLOWED_ORIGINS` | 生产环境 CORS 白名单（逗号分隔） | 空 |
| `VITE_API_BASE_URL` | 浏览器请求后端的地址 | `http://localhost:8000/api/v1` |
| `SEED_ADMIN_EMAIL` | seed 管理员邮箱 | `admin@example.com` |
| `SEED_ADMIN_PASSWORD` | seed 管理员密码 | `admin123` |

> 生产环境必须修改：`SECRET_KEY`、`DB_PASSWORD`、`SEED_ADMIN_PASSWORD`、`ALLOWED_ORIGINS`

---

## 安全注意事项

- `SECRET_KEY` 不得使用默认值上生产；生成命令：`python -c "import secrets; print(secrets.token_hex(32))"`
- 不得将实际 `.env` 文件提交到 git（已在 `.gitignore` 排除）
- 不得将数据库端口绑定到 `0.0.0.0`
- 生产环境 `ENVIRONMENT=production` 时 CORS 仅允许 `ALLOWED_ORIGINS` 中配置的域名
- 用户密码通过 bcrypt 哈希存储，禁止明文

---

## 文件索引（关键路径）

```
backend/app/main.py              # FastAPI 入口 + CORS + 路由注册
backend/app/core/config.py       # 配置（Settings）
backend/app/core/security.py     # JWT + 密码哈希
backend/app/core/database.py     # 异步数据库引擎
backend/app/api/deps.py          # 依赖注入（DBSession, CurrentUser, CurrentAdmin）
backend/app/api/auth.py          # 登录 /login、注册 /register、当前用户 /me
backend/app/api/users.py         # 用户 CRUD（管理员权限）
backend/app/models/base.py       # Base, TimestampMixin, SoftDeleteMixin
backend/app/models/user.py       # User 模型
backend/scripts/seed.py          # 初始化管理员账号
backend/alembic/env.py           # Alembic 异步迁移配置
frontend-admin/src/api/client.ts # Axios 客户端（token 拦截器）
frontend-admin/src/stores/auth.ts# 认证状态 (Zustand)
docker-compose.yml               # 服务编排
Makefile                         # 常用命令快捷方式
.env.example                     # 环境变量模板
```
