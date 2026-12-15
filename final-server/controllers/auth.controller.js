const service = require('../services/auth.service');
const { sendSuccess } = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');

const register = asyncHandler(async (req, res) => {
  sendSuccess(res, await service.register(req.body));
});

const login = asyncHandler(async (req, res) => {
  sendSuccess(res, await service.login(req.body));
});

const profile = asyncHandler(async (req, res) => {
  sendSuccess(res, await service.getProfile(req.user.id));
});

module.exports = { register, login, profile };
