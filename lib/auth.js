import jwt from 'jsonwebtoken';

export function getAdminFromToken(req) {
  const token = req.cookies.get('admin_token')?.value;
  if (!token) return null;

  try {
    const JWT_SECRET = process.env.JWT_SECRET || 'yarnlyknots_super_secure_jwt_token_secret_key_2026';
    const decoded = jwt.verify(token, JWT_SECRET);
    return decoded;
  } catch (error) {
    return null;
  }
}
