# 乡村振兴助农商城 · uni-app 移动端

用 HBuilderX 直接打开本目录即可运行，不需要 npm install。

## 运行步骤（给小白）

1. 打开 HBuilderX → 文件 → 导入 → 从本地目录导入 → 选 `D:\vue-work\final-project\final-mobile`。
2. 确认后端已经启动：`cd D:\vue-work\final-project\final-server && npm run dev`。
3. 改接口地址：打开 `utils/request.js`，把顶部 `BASE_URL` 里的 `localhost` 改成电脑 IP（手机 / 模拟器调试时必改，浏览器 H5 可先用 localhost）。
4. 点工具栏「运行」→「运行到浏览器 / H5」先看效果；再点「运行」→「运行到微信开发者工具」或「运行到手机或模拟器」。
5. 微信小程序第一次运行要在 `manifest.json` 里填自己的 appid（测试号也行），并把 `mp-weixin.setting.urlCheck` 保持 false。

## 页面清单

| 页面 | 路径 | 功能 |
| --- | --- | --- |
| 首页 | pages/index/index | Banner、分类入口、推荐商品 |
| 分类 | pages/category/category | 左侧分类、右侧商品 |
| 商品详情 | pages/detail/detail | 数量选择、加入购物车、立即购买 |
| 购物车 | pages/cart/cart | 改数量、删除、合计、去结算 |
| 确认订单 | pages/checkout/checkout | 填收货信息、提交订单 |
| 我的订单 | pages/orders/orders | 订单列表与状态 |
| 我的 | pages/mine/mine | 登录状态、入口、退出 |
| 登录 / 注册 | pages/login/login | 调 `/auth/login`、`/auth/register` |

## 和 PC 端共用的东西

- 同一套后端接口，路径和字段严格按 `final-server/docs/接口文档.md`。
- 同一份开发规范：`.lingma/rules`（两端内容完全一致）。
- 同一套配色：主色 `#3a7d7c`，背景 `#f5f8f7`，价格 `#c4552f`。

## 占位素材

`static/placeholder.png` 是开发占位图。等 AIGC 素材生成后，把商品 `cover` 字段改成对应图片路径即可，前端无需改代码。
