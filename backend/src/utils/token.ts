import crypto from "crypto";
import jwt, { Secret, SignOptions } from "jsonwebtoken";
import { env } from "../config/env";

type AccessTokenPayload = {
  sub: string;
  email: string;
};

const accessSecret: Secret = env.JWT_ACCESS_SECRET;
const accessTokenExpiresIn = env.ACCESS_TOKEN_TTL as SignOptions["expiresIn"];

export const createAccessToken = (payload: AccessTokenPayload): string => {
  return jwt.sign(payload, accessSecret, { expiresIn: accessTokenExpiresIn });
};

export const verifyAccessToken = (token: string): AccessTokenPayload => {
  const decoded = jwt.verify(token, accessSecret);
  if (typeof decoded === "string") {
    throw new Error("Invalid access token payload");
  }

  return {
    sub: decoded.sub ?? "",
    email: typeof decoded.email === "string" ? decoded.email : ""
  };
};

export const getTokenExpiryDate = (days: number): Date => {
  const now = Date.now();
  return new Date(now + days * 24 * 60 * 60 * 1000);
};

export const createOpaqueToken = (): string => {
  return crypto.randomBytes(48).toString("hex");
};

export const hashOpaqueToken = (token: string): string => {
  return crypto.createHash("sha256").update(token).digest("hex");
};

export const getBearerToken = (authorizationHeader?: string): string | null => {
  if (!authorizationHeader) {
    return null;
  }

  const [scheme, value] = authorizationHeader.split(" ");
  if (scheme?.toLowerCase() !== "bearer" || !value) {
    return null;
  }

  return value;
};

export type { AccessTokenPayload };
