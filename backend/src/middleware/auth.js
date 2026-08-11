// src/middleware/auth.js
import jwt from 'jsonwebtoken';

// Verifica o token JWT enviado em "Authorization: Bearer <token>".
// Em caso de sucesso, anexa o payload decodificado em req.user ({ id, tipo }).
export const requireAuth = (req, res, next) => {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ error: 'Token ausente' });
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    // Falha de configuração do servidor, não do cliente.
    console.error('JWT_SECRET não definido no ambiente.');
    return res.status(500).json({ error: 'Configuração de autenticação ausente' });
  }

  try {
    req.user = jwt.verify(token, secret); // { id, tipo, iat, exp }
    return next();
  } catch (err) {
    // Token inválido ou expirado → 401 (problema de autenticação).
    return res.status(401).json({ error: 'Token inválido ou expirado' });
  }
};

// Exige que o usuário autenticado seja admin.
// Usar sempre DEPOIS de requireAuth. Retorna 403 (autenticado, mas sem permissão).
export const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.tipo !== 'admin') {
    return res.status(403).json({ error: 'Acesso restrito a administradores' });
  }
  return next();
};
