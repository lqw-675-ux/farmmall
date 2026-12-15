# 乡村振兴助农商城 · Express 后端

面向网页前端技术综合大作业的完整后端，技术栈：Node.js + Express 4 + MySQL 8 + mysql2/promise + JWT + bcryptjs。

服务端口 `3000`，接口前缀 `/api`，完整前缀 `http://localhost:3000/api`。

---

## 一、环境准备

1. 安装 **Node.js**（建议 16 或更高版本），安装时勾选 npm。
2. 安装 **MySQL 8**，并记下 root 密码。
3. 用一个空白文件夹放本项目（比如 `D:\vue-work\final-project\final-server`）。

检查安装是否成功，打开命令行（Win + R 输入 `cmd` 回车）：

```bash
node -v
npm -v
```

---

## 二、五步跑起来

### 第 1 步：复制配置文件

在本目录下执行（Windows CMD）：

```bash
copy .env.example .env
```

然后用记事本打开 `.env`，把 `DB_PASSWORD=123456` 改成你自己 MySQL 的 root 密码。
其他项一般不用改；`JWT_SECRET` 可以随便改成一个长字符串。

### 第 2 步：建数据库和表

方式 A —— 命令行（在 MySQL 的 bin 目录或已配置 PATH 的情况下）：

```bash
mysql -u root -p < sql/schema.sql
```

输入密码回车即可。想顺便插入演示商品，再执行：

```bash
mysql -u root -p < sql/seed.sql
```

方式 B —— 图形界面（Navicat / MySQL Workbench）：
新建查询，把 `sql/schema.sql` 全文复制进去执行；再执行 `sql/seed.sql`（可选）。

### 第 3 步：安装依赖

在本项目目录下执行：

```bash
npm install
```

看到 `added xxx packages` 就成功了。

### 第 4 步：启动服务

开发模式（改代码自动重启，推荐）：

```bash
npm run dev
```

生产模式：

```bash
npm start
```

看到下面这行说明启动成功：

```
乡村振兴助农商城后端已启动：http://localhost:3000/api
```

### 第 5 步：测试一下

浏览器打开 <http://localhost:3000/api/categories>，看到下面这样就是 OK：

```json
{ "code": 0, "message": "ok", "data": [] }
```

如果导入了 `seed.sql`，会返回 5 个分类、25 个商品，以及演示账号 `farm_admin / admin123456`、`buyer01 / 123456`。

---

## 三、创建管理员账号

管理接口（分类增删改、商品增删改、管理订单）要求 `role === 1`。

**推荐做法（最简单）**：先用注册接口注册一个普通用户，再执行 SQL 把它改成管理员。

1. 注册（用 Postman 或 curl）：

```bash
curl -X POST http://localhost:3000/api/auth/register ^
  -H "Content-Type: application/json" ^
  -d "{\"username\":\"farm_admin\",\"password\":\"admin123456\",\"phone\":\"13800000000\"}"
```

2. 执行 SQL，把 role 改成 1：

```sql
USE farm_mall;
UPDATE users SET role = 1 WHERE username = 'farm_admin';
```

3. **重新登录**拿新的 token（token 里带着旧的 role，必须重新登录）。

```bash
curl -X POST http://localhost:3000/api/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"username\":\"farm_admin\",\"password\":\"admin123456\"}"
```

登录响应的 `data.token` 就是管理员 token。

**备选做法**：直接插入一个管理员（密码必须是 bcrypt hash）。先生成 hash：

```bash
node -e "console.log(require('bcryptjs').hashSync('admin123456', 10))"
```

把输出的 `$2a$10$...` 粘到下面 SQL 里执行：

```sql
USE farm_mall;
INSERT INTO users (username, password_hash, phone, role)
VALUES ('farm_admin', '粘贴刚才生成的hash', '13800000000', 1);
```

> 提示：上面 curl 命令里的 `^` 是 Windows CMD 的换行符；如果用 PowerShell 请改成反引号 `` ` ``，如果写成一行就不需要换行符。

---

## 四、前端怎么调用

所有需要登录的接口都要在请求头带：

```
Authorization: Bearer <登录返回的token>
```

例如用 fetch：

```js
const res = await fetch('http://localhost:3000/api/cart', {
  headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
});
const result = await res.json(); // { code, message, data }
if (result.code === 0) { /* 成功 */ }
```

跨域（CORS）已经开启，Vue/uni-app 直接请求即可。

统一响应结构：

```json
{ "code": 0, "message": "ok", "data": {} }
```

错误码：`0` 成功、`40001` 参数错误、`40101` 未登录、`40301` 无权限、`40401` 资源不存在、`40901` 库存不足、`42901` 请求过频、`50001` 服务器错误。

手机号在**所有接口返回时都已脱敏**，如 `138****5678`；下单/地址接口仍要传完整手机号。

分页参数：`page` 最小 1（默认 1），`size` 最小 1 最大 50（默认 10）。

---

## 五、目录结构

```
final-server/
├── app.js                 入口：中间件、路由挂载、错误处理
├── package.json           依赖与启动脚本
├── .env.example           环境变量模板（复制为 .env）
├── config/
│   ├── db.js              MySQL 连接池 + 事务工具
│   └── constants.js       错误码 / JWT / 订单状态常量
├── middleware/
│   ├── auth.js            JWT 登录鉴权
│   ├── admin.js           管理员角色鉴权
│   ├── errorHandler.js    统一错误处理（不泄露堆栈）
│   └── rateLimiter.js     express-rate-limit 限流
├── models/                ____________________________ 数据访问层（全部 SQL 参数化）
│   ├── user.model.js
│   ├── category.model.js
│   ├── product.model.js
│   ├── cart.model.js
│   ├── order.model.js
│   └── address.model.js
├── services/              业务层（校验、事务、脱敏拼接）
├── controllers/           控制器层（收参数、返回统一结构）
├── routes/                路由层（鉴权挂载）
├── utils/                 响应/脱敏/校验/异常/异步包装
├── sql/
│   ├── schema.sql         建库建表
│   └── seed.sql           可选演示数据
└── docs/
    └── 接口文档.md         每个接口的真实请求与响应示例
```

---

## 六、常见问题

**Q：启动报 `Access denied for user 'root'@'localhost'`**
A：`.env` 里的 `DB_PASSWORD` 写错了，改成 MySQL 的真实密码。

**Q：启动报 `Unknown database 'farm_mall'`**
A：第 2 步没执行，或者 `.env` 的 `DB_NAME` 被改过。

**Q：报 `EADDRINUSE: address already in use :::3000`**
A：3000 端口被占用。关掉占用程序，或改 `.env` 里的 `PORT`（前端地址也要跟着改）。

**Q：管理接口返回 40301**
A：当前账号 `role` 不是 1，或者用的是旧 token。改成 role=1 后重新登录。

**Q：返回 40101**
A：没带 token、token 写错、或者 token 过期了（默认 7 天）。

**Q：改了代码没生效**
A：用 `npm run dev` 会自动重启；如果用 `npm start`，需要手动 Ctrl+C 后重新启动。

完整接口说明见 [`docs/接口文档.md`](docs/接口文档.md)。
