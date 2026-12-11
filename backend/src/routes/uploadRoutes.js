const router = require("express").Router();
const upload = require("../middleware/upload");
const { authenticate } = require("../middleware/auth");
const { success, failure } = require("../utils/apiResponse");

router.use(authenticate);

// NOTE: In production, swap this to stream the file to Cloudinary and
// return the secure_url instead of the local path. Local disk storage is
// used here so the project runs fully offline out of the box.
router.post("/", upload.single("file"), (req, res) => {
  if (!req.file) return failure(res, 400, "No file uploaded.");
  const fileUrl = `/uploads/${req.file.filename}`;
  return success(res, 201, "File uploaded successfully.", { url: fileUrl });
});

module.exports = router;
