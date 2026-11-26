
const express = require('express');
const os = require('os');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');
const notesRouter = require('./routes/notes');
const authRouter = require('./routes/auth');

// Phòng chống NoSQL injection
mongoose.set('sanitizeFilter', true);

const app = express();

// Cấu hình proxy cho Codespaces và Vercel
app.set('trust proxy', 1);

// Bổ sung HTTP header bảo mật
app.use(helmet());

// Giới hạn kích thước JSON request
app.use(express.json({ limit: '100kb' }));

// API xác thực và giới hạn số lần yêu cầu
app.use('/auth', rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20
}), authRouter);

// GET / - Giữ nguyên API từ Bài 1
app.get('/', (req, res) => {
  res.json({
    message: 'Xin chào từ đám mây!',
    host: os.hostname(),
    platform: `${os.type()} ${os.release()}`,
    cpus: os.cpus().length,
    memoryGB: Number((os.totalmem() / 1024 ** 3)).toFixed(1) * 1,
    uptimeSec: Math.round(os.uptime()),
    time: new Date().toISOString()
  });
});

// API CRUD và Upload File - Bài 3
app.use('/notes', notesRouter);

// Middleware xử lý lỗi
app.use((err, req, res, next) => {
  console.error(err);

  const clientError =
    ['ValidationError', 'CastError'].includes(err.name) ||
    err.code === 'LIMIT_FILE_SIZE';

  res.status(clientError ? 400 : 500).json({
    error: err.message
  });
});

module.exports = app;
