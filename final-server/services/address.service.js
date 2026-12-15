const pool = require('../config/db');
const addressModel = require('../models/address.model');
const AppError = require('../utils/AppError');
const { parseId, isPhone } = require('../utils/validate');
const { maskPhone } = require('../utils/mask');

const format = (row) => ({
  id: row.id,
  receiver: row.receiver,
  phone: maskPhone(row.phone),
  address: row.address,
  isDefault: Number(row.is_default),
  createdAt: row.created_at,
});

const getOne = async (userId, id) => {
  const row = await addressModel.findById(id);
  if (!row || Number(row.user_id) !== Number(userId)) {
    throw new AppError(40401, '地址不存在');
  }
  return format(row);
};

const buildFields = (body = {}, isCreate = false) => {
  const fields = {};
  if (isCreate || body.receiver !== undefined) {
    if (!body.receiver || !String(body.receiver).trim()) throw new AppError(40001, '收货人不能为空');
    fields.receiver = String(body.receiver).trim();
  }
  if (isCreate || body.phone !== undefined) {
    if (!isPhone(body.phone)) throw new AppError(40001, '手机号格式不正确');
    fields.phone = String(body.phone);
  }
  if (isCreate || body.address !== undefined) {
    if (!body.address || !String(body.address).trim()) throw new AppError(40001, '收货地址不能为空');
    fields.address = String(body.address).trim();
  }
  const defaultRaw = body.is_default !== undefined ? body.is_default : body.isDefault;
  if (defaultRaw !== undefined) {
    const value = Number(defaultRaw);
    if (![0, 1].includes(value)) throw new AppError(40001, 'is_default 只能为 0 或 1');
    fields.is_default = value;
  }
  return fields;
};

const list = async (userId) => (await addressModel.findByUser(userId)).map(format);

const create = async (userId, body = {}) => {
  const fields = buildFields(body, true);
  const id = await pool.transaction(async (conn) => {
    if (fields.is_default === 1) await addressModel.clearDefault(conn, userId);
    return addressModel.create(conn, {
      user_id: userId,
      receiver: fields.receiver,
      phone: fields.phone,
      address: fields.address,
      is_default: fields.is_default || 0,
    });
  });
  return getOne(userId, id);
};

const update = async (userId, rawId, body = {}) => {
  const id = parseId(rawId);
  await getOne(userId, id);
  const fields = buildFields(body, false);
  if (!Object.keys(fields).length) throw new AppError(40001, '没有需要更新的字段');

  await pool.transaction(async (conn) => {
    if (fields.is_default === 1) await addressModel.clearDefault(conn, userId);
    await addressModel.update(conn, id, fields);
  });
  return getOne(userId, id);
};

const remove = async (userId, rawId) => {
  const id = parseId(rawId);
  await getOne(userId, id);
  await addressModel.remove(id);
  return null;
};

module.exports = { list, create, update, remove };
