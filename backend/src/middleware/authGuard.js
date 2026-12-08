import jwt from 'jsonwebtoken';

export default function authGuard(req, res, next) {
  const authorization = req.get('authorization') || '';
  const [scheme, token] = authorization.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({
      success: false,
      message: 'A valid Bearer token is required.',
    });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (
      typeof payload !== 'object' ||
      payload === null ||
      Array.isArray(payload) ||
      typeof payload.id !== 'string' ||
      typeof payload.role !== 'string'
    ) {
      return res.status(401).json({
        success: false,
        message: 'The token is invalid or expired.',
      });
    }

    req.user = { id: payload.id, role: payload.role };
    return next();
  } catch {
    return res.status(401).json({
      success: false,
      message: 'The token is invalid or expired.',
    });
  }
}
