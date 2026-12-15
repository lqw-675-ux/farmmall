const service = require('../services/address.service');
const { sendSuccess } = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');

const list = asyncHandler(async (req, res) => {
  sendSuccess(res, await service.list(req.user.id));
});

const create = asyncHandler(async (req, res) => {
  sendSuccess(res, await service.create(req.user.id, req.body));
});

const update = asyncHandler(async (req, res) => {
  sendSuccess(res, await service.update(req.user.id, req.params.id, req.body));
});

const remove = asyncHandler(async (req, res) => {
  sendSuccess(res, await service.remove(req.user.id, req.params.id));
});

module.exports = { list, create, update, remove };
