const service = require('../services/order.service');
const { sendSuccess } = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');

const create = asyncHandler(async (req, res) => {
  sendSuccess(res, await service.create(req.user.id, req.body));
});

const createDirect = asyncHandler(async (req, res) => {
  sendSuccess(res, await service.createDirect(req.user.id, req.body));
});

const listMine = asyncHandler(async (req, res) => {
  sendSuccess(res, await service.listMine(req.user.id, req.query));
});

const detail = asyncHandler(async (req, res) => {
  sendSuccess(res, await service.detail(req.user.id, req.params.id));
});

const cancel = asyncHandler(async (req, res) => {
  sendSuccess(res, await service.cancel(req.user.id, req.params.id));
});

const pay = asyncHandler(async (req, res) => {
  sendSuccess(res, await service.pay(req.user.id, req.params.id));
});

const adminList = asyncHandler(async (req, res) => {
  sendSuccess(res, await service.adminList(req.query));
});

const adminUpdateStatus = asyncHandler(async (req, res) => {
  sendSuccess(res, await service.adminUpdateStatus(req.params.id, req.body));
});

module.exports = { create, createDirect, listMine, detail, cancel, pay, adminList, adminUpdateStatus };
