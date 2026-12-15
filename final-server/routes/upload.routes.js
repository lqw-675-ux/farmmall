const router = require('express').Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const { sendSuccess } = require('../utils/response');
const AppError = require('../utils/AppError');

const adminImagesDir = path.resolve(__dirname, '../../final-admin/public/static/images');
const mobileImagesDir = path.resolve(__dirname, '../../final-mobile/static/images');
fs.mkdirSync(adminImagesDir, { recursive: true });
fs.mkdirSync(mobileImagesDir, { recursive: true });

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 3 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (ext !== '.webp') {
      return cb(new AppError(40001, '只支持 WebP 图片，请先转换格式'));
    }
    return cb(null, true);
  },
});

router.post('/cover', auth, admin, upload.single('file'), (req, res, next) => {
  try {
    if (!req.file) throw new AppError(40001, '请选择要上传的图片');
    const random = Math.random().toString(36).slice(2, 8);
    const filename = `product-${Date.now()}-${random}.webp`;
    fs.writeFileSync(path.join(adminImagesDir, filename), req.file.buffer);
    fs.writeFileSync(path.join(mobileImagesDir, filename), req.file.buffer);
    sendSuccess(res, { url: '/static/images/' + filename });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
