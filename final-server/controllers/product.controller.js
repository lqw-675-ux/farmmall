const service = require('../services/product.service');
const { sendSuccess } = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');

const list = asyncHandler(async (req, res) => {
  sendSuccess(res, await service.list(req.query));
});

const detail = asyncHandler(async (req, res) => {
  sendSuccess(res, await service.getById(req.params.id));
});

const create = asyncHandler(async (req, res) => {
  sendSuccess(res, await service.create(req.body));
});

const update = asyncHandler(async (req, res) => {
  sendSuccess(res, await service.update(req.params.id, req.body));
});

const remove = asyncHandler(async (req, res) => {
  sendSuccess(res, await service.remove(req.params.id));
});

module.exports = { list, detail, create, update, remove };
