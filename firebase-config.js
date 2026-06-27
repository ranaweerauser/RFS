// ══ FIREBASE + CLOUDINARY CONFIG ══
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyAWAqUzY_qsHXjp813PXBrBYt2zTSQKf7k",
  authDomain: "ranaweera-family-super-9210b.firebaseapp.com",
  projectId: "ranaweera-family-super-9210b",
  storageBucket: "ranaweera-family-super-9210b.firebasestorage.app",
  messagingSenderId: "842027621115",
  appId: "1:842027621115:web:b23c8f57be72b150a32e5e",
  measurementId: "G-LXB5J0C2R0"
};
const CLOUDINARY = {
  cloudName: "dn36airle",
  uploadPreset: "Ranaweera-Family-Super1",
  baseUrl: "https://api.cloudinary.com/v1_1/dn36airle"
};
// Upload media to Cloudinary
async function cloudinaryUpload(file) {
  const fd = new FormData();
  fd.append('file', file);
  fd.append('upload_preset', CLOUDINARY.uploadPreset);
  const type = file.type.startsWith('video/') ? 'video' : 'image';
  const res = await fetch(`${CLOUDINARY.baseUrl}/${type}/upload`, { method: 'POST', body: fd });
  const data = await res.json();
  if (!data.secure_url) throw new Error(data.error?.message || 'Upload failed');
  return data.secure_url;
}
window.cloudinaryUpload = cloudinaryUpload;
window.CLOUDINARY = CLOUDINARY;
