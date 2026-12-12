import jwt from "jsonwebtoken";

// Valida o token JWT enviado no cookie httpOnly "contratos_token".
// Importante: nunca registrar o token ou os cookies em log.
const authMiddleware = (req, res, next) => {
  const token = req.cookies?.contratos_token;

  if (!token) {
    return res.status(401).json({ message: "Não autenticado" });
  }

  try {
    req.usuario = jwt.verify(token, process.env.JWT_SECRET);
    return next();
  } catch {
    return res.status(401).json({ message: "Token inválido ou expirado" });
  }
};

export default authMiddleware;
