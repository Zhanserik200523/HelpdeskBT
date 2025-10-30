import multer from 'multer';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const UPLOAD_DIR = path.join(process.cwd(), 'uploads');

// гарантируем, что папка существует
if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

// 10 МБ на файл
const MAX_FILE_SIZE = 10 * 1024 * 1024;
// допустимые типы (можно расширить при необходимости)
const ALLOWED = new Set([
    'image/jpeg', 'image/png', 'image/webp', 'image/gif',
    'application/pdf'
]);

const storage = multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
    filename: (_req, file, cb) => {
        const ext = path.extname(file.originalname) || '';
        const base = crypto.randomBytes(16).toString('hex');
        cb(null, `${Date.now()}_${base}${ext}`);
    }
});

const fileFilter = (_req, file, cb) => {
    if (ALLOWED.has(file.mimetype)) cb(null, true);
    else cb(new Error('Unsupported file type'), false);
};

export const upload = multer({
    storage,
    limits: { fileSize: MAX_FILE_SIZE, files: 5 }, // не более 5 файлов за раз
    fileFilter
});
