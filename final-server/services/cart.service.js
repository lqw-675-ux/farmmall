const cartModel = require('../models/cart.model');
const productModel = require('../models/product.model');
const AppError = require('../utils/AppError');
const { parseId } = require('../utils/validate');

const format = (row) => ({
  id: row.id,
  productId: row.product_id,
  productName: row.product_name,
  cover: row.cover,
  price: Number(row.price),
  stock: Number(row.stock),
  quantity: Number(row.quantity),
  subtotal: Number((Number(row.price) * Number(row.quantity)).toFixed(2)),
  createdAt: row.created_at,
});

const getCart = async (userId) => (await cartModel.findByUser(userId)).map(format);

const checkQuantity = (quantity) => {
  const q = Number(quantity);
  if (!Number.isInteger(q) || q <= 0) throw new AppError(40001, '数量必须为正整数');
  return q;
};

const add = async (userId, body = {}) => {
  const productId = parseId(body.productId);
  const quantity = checkQuantity(body.quantity);

  const product = await productModel.findById(productId);
  if (!product) throw new AppError(40401, '商品不存在');
  if (Number(product.status) !== 1) throw new AppError(40001, '商品已下架');

  const existing = await cartModel.findByUserAndProduct(userId, productId);
  const nextQuantity = (existing ? Number(existing.quantity) : 0) + quantity;
  if (nextQuantity > Number(product.stock)) throw new AppError(40901, '库存不足');

  if (existing) await cartModel.updateQuantity(existing.id, nextQuantity);
  else await cartModel.create({ user_id: userId, product_id: productId, quantity });

  return getCart(userId);
};

const update = async (userId, rawId, body = {}) => {
  const id = parseId(rawId);
  const quantity = checkQuantity(body.quantity);

  const item = await cartModel.findById(id);
  if (!item || Number(item.user_id) !== Number(userId)) {
    throw new AppError(40401, '购物车条目不存在');
  }
  const product = await productModel.findById(item.product_id);
  if (!product) throw new AppError(40401, '商品不存在');
  if (quantity > Number(product.stock)) throw new AppError(40901, '库存不足');

  await cartModel.updateQuantity(id, quantity);
  return getCart(userId);
};

const remove = async (userId, rawId) => {
  const id = parseId(rawId);
  const item = await cartModel.findById(id);
  if (!item || Number(item.user_id) !== Number(userId)) {
    throw new AppError(40401, '购物车条目不存在');
  }
  await cartModel.remove(id);
  return getCart(userId);
};

const clear = async (userId) => {
  await cartModel.clearByUser(userId);
  return [];
};

module.exports = { getCart, add, update, remove, clear };
