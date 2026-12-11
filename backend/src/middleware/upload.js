const multer = require("multer");
const path = require("path");
const fs = require("fs");
const os = require("os");

const localUploadDir = path.join(__dirname, "../../uploads");
let uploadDir = process.env.VERCEL
  ? path.join(os.tmpdir(), "pawnest-uploads")
  : localUploadDir;

try {
  if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
} catch {
  uploadDir = path.join(os.tmpdir(), "pawnest-uploads");
  if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${unique}${path.extname(file.originalname)}`);
  },
});

const fileFilter = (req, file, cb) => {
  const allowed = /jpeg|jpg|png|webp|pdf/;
  const ext = allowed.test(path.extname(file.originalname).toLowerCase());
  if (ext) return cb(null, true);
  cb(new Error("Only image (jpg, png, webp) and PDF files are allowed."));
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
});

upload.uploadDir = uploadDir;

module.exports = upload;
