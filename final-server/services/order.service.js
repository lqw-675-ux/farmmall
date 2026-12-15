const pool = require('../config/db');
const orderModel = require('../models/order.model');
const cartModel = require('../models/cart.model');
const AppError = require('../utils/AppError');
const { parseId, parsePagination, isPhone, isPositiveInt } = require('../utils/validate');
const { maskPhone } = require('../utils/mask');
const { ORDER_STATUS } = require('../config/constants');

const genOrderNo = () => {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const stamp = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}` +
    `${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
  return `FM${stamp}${Math.floor(Math.random() * 9000) + 1000}`;
};

const formatOrder = (row) => ({
  id: row.id,
  orderNo: row.order_no,
  totalAmount: Number(row.total_amount),
  status: Number(row.status),
  statusText: ORDER_STATUS[row.status] || '未知状态',
  receiver: row.receiver,
  phone: maskPhone(row.phone),
  address: row.address,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

const getDetailForUser = async (userId, rawId) => {
  const id = parseId(rawId);
  const order = await orderModel.findById(id);
  if (!order || Number(order.user_id) !== Number(userId)) {
    throw new AppError(40401, '订单不存在');
  }
  const items = await orderModel.findItems(id);
  return {
    ...formatOrder(order),
    items: items.map((item) => ({
      productId: item.product_id,
      productName: item.product_name,
      price: Number(item.price),
      quantity: Number(item.quantity),
      subtotal: Number(item.subtotal),
    })),
  };
};

const assertAddress = (body) => {
  const { receiver, phone, address } = body;
  if (!receiver || !String(receiver).trim()) throw new AppError(40001, '收货人不能为空');
  if (!isPhone(phone)) throw new AppError(40001, '手机号格式不正确');
  if (!address || !String(address).trim()) throw new AppError(40001, '收货地址不能为空');
  return {
    receiver: String(receiver).trim(),
    phone: String(phone),
    address: String(address).trim(),
  };
};

// cartIds 支持数组或逗号分隔字符串；不传表示整个购物车
const parseCartIds = (value) => {
  if (value === undefined || value === null || value === '') return null;
  const raw = Array.isArray(value) ? value : String(value).split(',');
  const ids = [...new Set(raw.map((v) => Number(v)).filter((n) => Number.isInteger(n) && n > 0))];
  return ids;
};

const lockProduct = async (conn, productId) => {
  const [rows] = await conn.execute(
    'SELECT id, name, price, stock, status FROM products WHERE id = ? FOR UPDATE',
    [productId]
  );
  return rows[0] || null;
};

const buildSnapshot = (product, quantity) => {
  if (!product) throw new AppError(40401, '商品不存在');
  if (Number(product.status) !== 1) throw new AppError(40001, `商品“${product.name}”已下架`);
  if (Number(product.stock) < Number(quantity)) {
    throw new AppError(40901, `商品“${product.name}”库存不足`);
  }
  const price = Number(product.price);
  const subtotal = Number((price * Number(quantity)).toFixed(2));
  return {
    product_id: product.id,
    product_name: product.name,
    price: price.toFixed(2),
    quantity: Number(quantity),
    subtotal: subtotal.toFixed(2),
  };
};

// 从购物车下单：可整单结算，也可只结算勾选的 cartIds
const create = async (userId, body = {}) => {
  const addressInfo = assertAddress(body);
  const cartItems = await cartModel.findByUserWithProduct(userId);
  if (!cartItems.length) throw new AppError(40001, '购物车为空，无法下单');

  const cartIds = parseCartIds(body.cartIds);
  let items = cartItems;
  if (cartIds) {
    if (!cartIds.length) throw new AppError(40001, '请选择要结算的商品');
    const idSet = new Set(cartIds);
    items = cartItems.filter((item) => idSet.has(Number(item.cart_id)));
    if (items.length !== cartIds.length) {
      throw new AppError(40001, '购物车商品已变化，请刷新后重试');
    }
  }

  const orderNo = genOrderNo();
  const orderId = await pool.transaction(async (conn) => {
    const snapshot = [];
    let total = 0;

    for (const item of items) {
      const product = await lockProduct(conn, item.product_id);
      const row = buildSnapshot(product, item.quantity);
      total += Number(row.subtotal);
      snapshot.push(row);
    }

    total = Number(total.toFixed(2));
    const newOrderId = await orderModel.create(conn, {
      order_no: orderNo,
      user_id: userId,
      total_amount: total.toFixed(2),
      ...addressInfo,
    });

    for (const item of snapshot) {
      await conn.execute(
        'UPDATE products SET stock = stock - ? WHERE id = ?',
        [item.quantity, item.product_id]
      );
      await orderModel.addItem(conn, { order_id: newOrderId, ...item });
    }

    if (cartIds) {
      const placeholders = cartIds.map(() => '?').join(',');
      await conn.execute(
        `DELETE FROM cart WHERE user_id = ? AND id IN (${placeholders})`,
        [userId, ...cartIds]
      );
    } else {
      await conn.execute('DELETE FROM cart WHERE user_id = ?', [userId]);
    }
    return newOrderId;
  });

  return getDetailForUser(userId, orderId);
};

// 立即购买：不经过购物车，直接按商品和数量下单
const createDirect = async (userId, body = {}) => {
  const addressInfo = assertAddress(body);
  const productId = parseId(body.productId);
  const quantity = Number(body.quantity);
  if (!isPositiveInt(quantity)) throw new AppError(40001, '购买数量必须为正整数');

  const orderNo = genOrderNo();
  const orderId = await pool.transaction(async (conn) => {
    const product = await lockProduct(conn, productId);
    const row = buildSnapshot(product, quantity);
    const newOrderId = await orderModel.create(conn, {
      order_no: orderNo,
      user_id: userId,
      total_amount: row.subtotal,
      ...addressInfo,
    });
    await conn.execute(
      'UPDATE products SET stock = stock - ? WHERE id = ?',
      [quantity, productId]
    );
    await orderModel.addItem(conn, { order_id: newOrderId, ...row });
    return newOrderId;
  });

  return getDetailForUser(userId, orderId);
};

const listMine = async (userId, query = {}) => {
  const { page, size, offset } = parsePagination(query);
  const result = await orderModel.findByUser(userId, offset, size);
  return {
    list: result.rows.map(formatOrder),
    total: result.total,
    page,
    size,
  };
};

const detail = async (userId, rawId) => getDetailForUser(userId, rawId);

// 取消订单：仅待付款/待发货可取消，事务内回滚库存
const cancel = async (userId, rawId) => {
  const id = parseId(rawId);
  const order = await orderModel.findById(id);
  if (!order || Number(order.user_id) !== Number(userId)) {
    throw new AppError(40401, '订单不存在');
  }
  if (![0, 1].includes(Number(order.status))) {
    throw new AppError(40001, '当前订单状态不能取消');
  }

  await pool.transaction(async (conn) => {
    const [items] = await conn.execute(
      'SELECT product_id, quantity FROM order_items WHERE order_id = ?',
      [id]
    );
    for (const item of items) {
      await conn.execute(
        'UPDATE products SET stock = stock + ? WHERE id = ?',
        [item.quantity, item.product_id]
      );
    }
    await conn.execute(
      'UPDATE orders SET status = 4 WHERE id = ? AND status IN (0, 1)',
      [id]
    );
  });

  return getDetailForUser(userId, id);
};

// 用户支付：待付款 -> 待发货
const pay = async (userId, rawId) => {
  const id = parseId(rawId);
  const order = await orderModel.findById(id);
  if (!order || Number(order.user_id) !== Number(userId)) {
    throw new AppError(40401, '订单不存在');
  }
  if (Number(order.status) !== 0) {
    throw new AppError(40001, '当前订单状态不能支付');
  }
  await orderModel.updateStatus(id, 1);
  return getDetailForUser(userId, id);
};

const adminList = async (query = {}) => {
  const { page, size, offset } = parsePagination(query);
  let status;
  if (query.status !== undefined && query.status !== '' && query.status !== null) {
    const s = Number(query.status);
    if (!Object.prototype.hasOwnProperty.call(ORDER_STATUS, s)) {
      throw new AppError(40001, '订单状态参数错误');
    }
    status = s;
  }
  const result = await orderModel.adminFindAll({ status, offset, size });
  return {
    list: result.rows.map(formatOrder),
    total: result.total,
    page,
    size,
  };
};

const adminUpdateStatus = async (rawId, body = {}) => {
  const id = parseId(rawId);
  const status = Number(body.status);
  if (!Object.prototype.hasOwnProperty.call(ORDER_STATUS, status)) {
    throw new AppError(40001, '订单状态参数错误');
  }
  const order = await orderModel.findById(id);
  if (!order) throw new AppError(40401, '订单不存在');
  if (Number(order.status) === 4) throw new AppError(40001, '已取消的订单不能修改状态');

  await orderModel.updateStatus(id, status);
  return getDetailForUser(order.user_id, id);
};

module.exports = {
  create,
  createDirect,
  listMine,
  detail,
  cancel,
  pay,
  adminList,
  adminUpdateStatus,
};
