const service = require('../services/cart.service');
const { sendSuccess } = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');

const list = asyncHandler(async (req, res) => {
  sendSuccess(res, await service.getCart(req.user.id));
});

const add = asyncHandler(async (req, res) => {
  sendSuccess(res, await service.add(req.user.id, req.body));
});

const update = asyncHandler(async (req, res) => {
  sendSuccess(res, await service.update(req.user.id, req.params.id, req.body));
});

const remove = asyncHandler(async (req, res) => {
  sendSuccess(res, await service.remove(req.user.id, req.params.id));
});

const clear = asyncHandler(async (req, res) => {
  sendSuccess(res, await service.clear(req.user.id));
});

module.exports = { list, add, update, remove, clear };
