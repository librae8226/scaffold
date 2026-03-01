# CLAUDE.md — AI 开发工作规范

本文件为 AI（Claude Code）在此项目上进行开发、维护和部署的指导规范。
**任何影响流程或约定的任务，更新 CLAUDE.md 是 definition of done 的一部分。**

---

## 项目概览

全栈脚手架，四个 Docker 服务：

| 服务 | 目录 | 技术 | 主机绑定 |
|------|------|------|----------|
| backend | `backend/` | FastAPI + PostgreSQL | `127.0.0.1:${BACKEND_PORT}` |
| frontend-admin | `frontend-admin/` | React + Vite | `0.0.0.0:${ADMIN_PORT}` |
| frontend-portal | `frontend-portal/` | React + Vite | `0.0.0.0:${PORTAL_PORT}` |
| postgres | — | PostgreSQL 16 | 不暴露主机端口 |

端口默认值及所有可配置项见 `.env.example`。

---

## 文档规范

文档是 definition of done 的一部分。每次修改代码都必须同步更新对应文档。

| 变更类型 | 更新位置 |
|----------|----------|
| 新功能 / 新模块 | `README.md`（如影响使用方式） |
| Bug 修复 | commit message body 说明根因和修复方式 |
| Schema 变更 | 同步更新相关模型文件及迁移脚本 |
| 依赖变更 | commit message 注明版本 |
| 流程 / 约定变更 | 本文件（`CLAUDE.md`） |
| 影响部署的变更 | `README.md` |

### 文件职责

- **`CLAUDE.md`** — 工作规范（本文件）。约定有变动时立即更新。
- **`README.md`** — 快速上手。只写怎么跑，不写为什么。
- **`.env.example`** — 全局配置模板。所有可配置项的权威来源。

---

## 代码规范

### 通用

- 只实现当前任务要求的内容，不做投机性功能。
- 不对未修改的代码添加注释或 docstring。
- 不为不可能发生的场景添加错误处理。
- 每个 commit 只包含一个逻辑变更。
- SQL 只用参数化查询，禁止字符串拼接。

### Python

- 所有函数签名加类型注解，除非确实无法避免否则不用 `Any`。
- 遵循现有模块结构，新 API 端点放在 `backend/app/api/`。
- 错误用 `HTTPException` 抛出并附带合适的 status code，由 FastAPI 负责序列化。
- async 函数内避免同步 I/O。

### TypeScript / React

- 启用 TypeScript strict 模式，不用 `any`。
- 状态和副作用只用 hooks，不直接操作 DOM。
- 组件保持单一职责，逻辑抽取到 hooks，格式化抽取到工具函数。
- 避免深层嵌套的条件 JSX，优先用组合。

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
- **后端 API**: 绑定 `127.0.0.1`，仅本机访问；如需对外暴露，通过 Nginx 反代
- **数据库**: 不暴露主机端口，仅 Docker 内网可达

---

## 测试规范

### 自动化测试（目标状态）

后端所有非trivial逻辑都需要自动化测试，测试套件正在建设中。新增测试时：

- **框架**: 后端用 pytest + pytest-asyncio；前端用 Vitest
- **位置**: `backend/tests/` 镜像 `backend/app/` 结构；前端放 `src/__tests__/`
- **覆盖要求**（套件建立后执行）:
  - 所有 API 端点 — 至少覆盖 happy path + 关键错误场景
  - 数据校验 — 每个 Pydantic schema 用非法输入测试，确认返回 422 而非 500；边界值（负数、零、溢出）和枚举字段（非法状态码、未知角色）都要覆盖
  - 迁移脚本 — 对 fixture 数据库执行后断言行数和关键字段值
- 测试必须全部通过才能合并，失败的测试是阻塞项，不是警告。
- 新功能必须附带测试；Bug 修复必须附带回归测试。

### 手动验证（当前实践）

在自动化套件完善之前，每次提交前手动验证：

**服务控制**（所有操作通过 docker compose 或 Makefile）:

```bash
make up                              # 启动所有服务
make restart                         # 重启所有服务
docker compose restart <service>     # 重启单个服务
docker compose logs -f <service>     # 查看服务日志
make down                            # 停止所有服务
```

**后端验证**: 启动容器后，在 Swagger UI（`http://localhost:8000/docs`）测试受影响的端点，确认 status code 和 response body 与 schema 一致。

**前端验证**: 修改前端代码后重启对应容器，在浏览器打开对应页面，走完受影响的用户流程，检查浏览器 Console 和 Network tab 无报错。

访问地址（默认端口）:
- 管理后台: `http://localhost:5173`
- 用户前台: `http://localhost:5174`
- 后端 API / Swagger: `http://localhost:8000/docs`

**数据校验**: 对任何新增或修改的输入表单，测试缺少必填字段、超范围值和类型不匹配，确认 API 返回 422 而非 500。

**迁移脚本**: 在全新数据库上测试（`make clean && make up && make migrate && make seed`），执行后抽查关键数据。

**容器内自测**: 如 AI 运行在 Docker 沙箱中但可访问宿主机，可通过 `host.docker.internal` 直接验证：
- `http://host.docker.internal:8000` — 后端 API
- `http://host.docker.internal:5173` — 管理后台
- `http://host.docker.internal:5174` — 用户前台

---

## Git Commit 规范

### 格式

```
type(scope): short English subject (≤ 72 chars)

Optional body — 中文、英文均可。
说明为什么这样改，而不是改了什么。Bug 修复说明根因。
```

### 类型

| Tag | 用途 |
|-----|------|
| `feat` | 新功能 |
| `fix` | Bug 修复 |
| `docs` | 仅文档变更 |
| `refactor` | 重构（无行为变化） |
| `test` | 新增或修复测试 |
| `chore` | 工具、依赖、配置 |
| `style` | 格式调整，无逻辑变化 |

### 规则

- **Subject 行必须用英文**，不得包含中文。
- 祈使语气：用 "Add"、"Fix"、"Remove"，不用 "Added" 或 "Adds"。
- Subject ≤ 72 字符，不加句号。
- Body 与 subject 之间空一行。
- Body 可中英文混用。
- **commit 中不得包含敏感信息**（见下方安全规范）。
- **所有 commit 必须附 Co-Authored-By trailer**，格式：`Co-Authored-By: Claude <noreply@anthropic.com>`

### Commit 中禁止出现的内容

Commit message 是永久历史记录，禁止包含：

| 类别 | 示例 | 安全替代 |
|------|------|----------|
| 真实姓名 | 具体人名 | "user"、"admin" |
| 联系信息 | 邮箱、手机号、账号 ID | 通用描述 |
| 业务敏感数据 | 具体金额、具体 ID | 描述性说明（如 "negative amount"） |

---

## 标准开发流程

### 新增后端模块

```bash
# 1. 创建模型：backend/app/models/<name>.py
#    继承 Base, TimestampMixin, SoftDeleteMixin

# 2. 在 backend/app/models/__init__.py 导出

# 3. 生成并应用迁移
make shell-backend
alembic revision --autogenerate -m "add <name> table"
alembic upgrade head

# 4. 创建路由：backend/app/api/<name>.py

# 5. 在 backend/app/main.py 注册
#    app.include_router(<name>.router, prefix="/api/v1")
```

### 数据库迁移

```bash
make migrate           # 应用所有待执行迁移
make shell-backend     # 进入容器手动操作
# alembic revision --autogenerate -m "描述"
# alembic upgrade head
# alembic downgrade -1
```

### 重建服务

```bash
make build    # 重新构建所有镜像（依赖变更后执行）
make up       # 启动服务（已运行则 no-op）
make restart  # 重启服务（不重建镜像）
```

---

## 环境变量（`.env`）

所有配置集中在根目录 `.env`（模板：`.env.example`），docker-compose 和 Vite 均从此文件读取，是唯一的配置权威来源。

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

## 安全规范

- `SECRET_KEY` 不得用默认值上生产；生成命令：`python -c "import secrets; print(secrets.token_hex(32))"`
- 实际 `.env` 文件不得提交到 git（已在 `.gitignore` 排除）
- 数据库不暴露主机端口，不得将其绑定到 `0.0.0.0`
- 生产环境 CORS 仅允许 `ALLOWED_ORIGINS` 中明确配置的域名
- 用户密码通过 bcrypt 哈希存储，禁止明文存储或打印

---

## 关键文件索引

```
.env.example                     # 全局配置模板（权威来源）
docker-compose.yml               # 服务编排
Makefile                         # 常用命令快捷方式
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
frontend-admin/src/stores/auth.ts# 认证状态（Zustand）
```
