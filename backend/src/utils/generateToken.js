import jwt from "jsonwebtoken";
import env from "../config/env.js";

export const AUTH_COOKIE_NAME = "token";

const DEFAULT_COOKIE_MAX_AGE_MS = 24 * 60 * 60 * 1000;

export const generateToken = (userId) => {
  return jwt.sign(
    { userId: userId.toString() },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
};

export const verifyToken = (token) => {
  return jwt.verify(token, env.jwtSecret);
};

export const getCookieOptions = () => ({
  httpOnly: true,
  secure: env.isProduction,
  sameSite: env.isProduction ? "none" : "lax",
  path: "/",
  maxAge: DEFAULT_COOKIE_MAX_AGE_MS
});

export const setAuthCookie = (res, token) => {
  res.cookie(AUTH_COOKIE_NAME, token, getCookieOptions());
};

export const clearAuthCookie = (res) => {
  const { maxAge, ...options } = getCookieOptions();
  res.clearCookie(AUTH_COOKIE_NAME, options);
};

export default generateToken;
