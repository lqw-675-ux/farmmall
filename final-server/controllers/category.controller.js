const service = require('../services/category.service');
const { sendSuccess } = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');

const list = asyncHandler(async (req, res) => {
  sendSuccess(res, await service.list());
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

module.exports = { list, create, update, remove };
