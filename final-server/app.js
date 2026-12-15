require('dotenv').config();

const express = require('express');
const cors = require('cors');
const limiter = require('./middleware/rateLimiter');
const routes = require('./routes');
const errorHandler = require('./middleware/errorHandler');
const { sendError } = require('./utils/response');

const app = express();

// 基础中间件
app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// 所有 /api 请求先过限流
app.use('/api', limiter);

// 业务路由（前缀 /api）
app.use('/api', routes);

// 未匹配到的接口
app.use((req, res) => sendError(res, 40401, '接口不存在'));

// 统一错误处理（必须放在最后）
app.use(errorHandler);

const PORT = Number(process.env.PORT || 3000);

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`乡村振兴助农商城后端已启动：http://localhost:${PORT}/api`);
  });
}

module.exports = app;
