const categoryModel = require('../models/category.model');
const productModel = require('../models/product.model');
const AppError = require('../utils/AppError');
const { parseId } = require('../utils/validate');

const list = async () => categoryModel.findAll();

const getById = async (rawId) => {
  const row = await categoryModel.findById(parseId(rawId));
  if (!row) throw new AppError(40401, '分类不存在');
  return row;
};

const create = async (body = {}) => {
  const { name, sort = 0 } = body;
  if (!name || !String(name).trim()) throw new AppError(40001, '分类名称不能为空');
  const s = Number(sort);
  if (!Number.isInteger(s) || s < 0) throw new AppError(40001, 'sort 必须为非负整数');

  const id = await categoryModel.create({ name: String(name).trim(), sort: s });
  return getById(id);
};

const update = async (rawId, body = {}) => {
  const id = parseId(rawId);
  await getById(id);

  const fields = {};
  if (body.name !== undefined) {
    if (!String(body.name).trim()) throw new AppError(40001, '分类名称不能为空');
    fields.name = String(body.name).trim();
  }
  if (body.sort !== undefined) {
    const s = Number(body.sort);
    if (!Number.isInteger(s) || s < 0) throw new AppError(40001, 'sort 必须为非负整数');
    fields.sort = s;
  }
  if (!Object.keys(fields).length) throw new AppError(40001, '没有需要更新的字段');

  await categoryModel.update(id, fields);
  return getById(id);
};

const remove = async (rawId) => {
  const id = parseId(rawId);
  await getById(id);
  if (await productModel.countByCategory(id) > 0) {
    throw new AppError(40001, '该分类下已有商品，不能删除');
  }
  await categoryModel.remove(id);
  return null;
};

module.exports = { list, getById, create, update, remove };
