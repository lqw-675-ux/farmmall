const productModel = require('../models/product.model');
const categoryModel = require('../models/category.model');
const AppError = require('../utils/AppError');
const { parseId, parsePagination, toArray } = require('../utils/validate');

const normalizeImages = (images) => {
  const list = toArray(images).filter((v) => v !== null && v !== undefined && v !== '');
  return list.length ? JSON.stringify(list) : null;
};

const parseImages = (value) => {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [value];
  } catch (err) {
    return [value];
  }
};

const format = (row) => ({
  ...row,
  price: Number(row.price),
  stock: Number(row.stock),
  images: parseImages(row.images),
});

const list = async (query = {}) => {
  const { page, size, offset } = parsePagination(query);
  let categoryId;
  if (query.categoryId !== undefined && query.categoryId !== '' && query.categoryId !== null) {
    categoryId = parseId(query.categoryId);
  }
  const keyword = query.keyword ? String(query.keyword).trim() : '';

  const result = await productModel.list({ categoryId, keyword, offset, size });
  return {
    list: result.rows.map(format),
    total: result.total,
    page,
    size,
  };
};

const getById = async (rawId) => {
  const row = await productModel.findById(parseId(rawId));
  if (!row) throw new AppError(40401, '商品不存在');
  return format(row);
};

const checkCategory = async (value) => {
  const cid = parseId(value);
  if (!(await categoryModel.findById(cid))) throw new AppError(40401, '分类不存在');
  return cid;
};

const checkPrice = (value, required = false) => {
  if (value === undefined && !required) return undefined;
  const price = Number(value);
  if (!Number.isFinite(price) || price < 0) throw new AppError(40001, '价格必须为非负数');
  return price.toFixed(2);
};

const checkStock = (value, required = false) => {
  if (value === undefined && !required) return undefined;
  const stock = Number(value);
  if (!Number.isInteger(stock) || stock < 0) throw new AppError(40001, '库存必须为非负整数');
  return stock;
};

const checkStatus = (value) => {
  const status = Number(value);
  if (![0, 1].includes(status)) throw new AppError(40001, 'status 只能为 0 或 1');
  return status;
};

const buildCreateFields = async (body = {}) => {
  if (!body.name || !String(body.name).trim()) throw new AppError(40001, '商品名称不能为空');
  if (body.category_id === undefined && body.categoryId === undefined) {
    throw new AppError(40001, 'category_id 不能为空');
  }

  const fields = {
    name: String(body.name).trim(),
    category_id: await checkCategory(
      body.category_id !== undefined ? body.category_id : body.categoryId
    ),
    price: checkPrice(body.price, true),
    stock: checkStock(body.stock, true),
    status: body.status === undefined ? 1 : checkStatus(body.status),
  };
  if (body.subtitle !== undefined) fields.subtitle = body.subtitle == null ? null : String(body.subtitle);
  if (body.cover !== undefined) fields.cover = body.cover == null ? null : String(body.cover);
  if (body.images !== undefined) fields.images = normalizeImages(body.images);
  if (body.description !== undefined) fields.description = body.description == null ? null : String(body.description);
  if (body.origin !== undefined) fields.origin = body.origin == null ? null : String(body.origin);
  return fields;
};

const buildUpdateFields = async (body = {}) => {
  const fields = {};
  if (body.name !== undefined) {
    if (!String(body.name).trim()) throw new AppError(40001, '商品名称不能为空');
    fields.name = String(body.name).trim();
  }
  if (body.category_id !== undefined || body.categoryId !== undefined) {
    fields.category_id = await checkCategory(
      body.category_id !== undefined ? body.category_id : body.categoryId
    );
  }
  const price = checkPrice(body.price);
  if (price !== undefined) fields.price = price;
  const stock = checkStock(body.stock);
  if (stock !== undefined) fields.stock = stock;
  if (body.subtitle !== undefined) fields.subtitle = body.subtitle == null ? null : String(body.subtitle);
  if (body.cover !== undefined) fields.cover = body.cover == null ? null : String(body.cover);
  if (body.images !== undefined) fields.images = normalizeImages(body.images);
  if (body.description !== undefined) fields.description = body.description == null ? null : String(body.description);
  if (body.origin !== undefined) fields.origin = body.origin == null ? null : String(body.origin);
  if (body.status !== undefined) fields.status = checkStatus(body.status);

  if (!Object.keys(fields).length) throw new AppError(40001, '没有需要更新的字段');
  return fields;
};

const create = async (body) => {
  const id = await productModel.create(await buildCreateFields(body));
  return getById(id);
};

const update = async (rawId, body) => {
  const id = parseId(rawId);
  await getById(id);
  await productModel.update(id, await buildUpdateFields(body));
  return getById(id);
};

const remove = async (rawId) => {
  const id = parseId(rawId);
  await getById(id);
  await productModel.remove(id);
  return null;
};

module.exports = { list, getById, create, update, remove };
