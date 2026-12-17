import multer from "multer";
import { v2 as cloudinary } from "cloudinary";
import { Readable } from "stream";
import dotenv from "dotenv";

dotenv.config();

// 🔍 VALIDATE CLOUDINARY ENV VARS (CRITICAL for signature error)
if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
  console.error("🚨 CLOUDINARY FAILURE: Missing env vars in backend/.env");
  console.error("📋 1. cp backend/.env.example backend/.env");
  console.error("📋 2. Add cloud_name, api_key, api_secret from cloudinary.com/console");
  console.error("📋 3. npm start (restart required)");
}

/* ═══════════════════════════════════════════════════════
   CLOUDINARY CONFIG  (v2 - production ready)
═══════════════════════════════════════════════════════ */
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

/* ═══════════════════════════════════════════════════════
   FILE FILTER — images only (5MB max)
═══════════════════════════════════════════════════════ */
const fileFilter = (_req, file, cb) => {
  const allowed = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"];
  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Only JPG, PNG, WebP, GIF allowed"), false);
  }
};

/* ═══════════════════════════════════════════════════════
   MULTER memoryStorage → req.file.buffer (no disk writes)
═══════════════════════════════════════════════════════ */
const upload = multer({
  storage: multer.memoryStorage(),
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});

/* ═══════════════════════════════════════════════════════
   MAIN FUNCTION: buffer → Cloudinary URL
   
   Usage in controller:
   const imageUrl = await uploadToCloudinary(req.file.buffer, req.file.originalname);
═══════════════════════════════════════════════════════ */
export const uploadToCloudinary = async (buffer, originalName) => {
  if (!buffer) throw new Error("No file buffer provided");

  // Safe public_id: filename-timestamp
  const nameSafe = (originalName || "upload")
    .split(".")[0]
    .replace(/[^a-z0-9]/gi, "-")
    .substring(0, 50);
  
  const publicId = `pals-iit/${nameSafe}-${Date.now()}`;

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        public_id: publicId,
        resource_type: "image",
        transformation: [
          { width: 800, height: 600, crop: "limit", quality: "auto" }
        ]
      },
      (error, result) => {
        if (error) {
          const msg = error.http_code === 401 
            ? `Cloudinary auth failed (invalid signature) - check backend/.env` 
            : `Cloudinary upload failed: ${error.message}`;
          console.error("🚨", msg);
          return reject(new Error(msg));
        }
        console.log("✅ Cloudinary OK:", result.secure_url);
        resolve(result.secure_url);
      }
    );

    // Buffer → Readable stream → Cloudinary
    const readable = new Readable();
    readable.push(buffer);
    readable.push(null);
    readable.pipe(stream);
  });
};

export { cloudinary };
export default upload;

