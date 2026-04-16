import { User } from "@prisma/client";
import { env } from "../config/env";
import { prisma } from "../db/prisma";
import { AppError } from "../utils/app-error";
import { compareHash, hashValue } from "../utils/hash";
import {
  createAccessToken,
  createOpaqueToken,
  getTokenExpiryDate,
  hashOpaqueToken
} from "../utils/token";

type SessionContext = {
  ipAddress?: string;
  userAgent?: string;
};

type RegisterInput = {
  email: string;
  password: string;
  name?: string;
  username: string;
};

type LoginInput = {
  email: string;
  password: string;
};

type AuthResult = {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    email: string;
    name: string | null;
    username: string;
  };
};

const mapUser = (user: User, username: string) => ({
  id: user.id,
  email: user.email,
  name: user.name,
  username
});

const createSessionForUser = async (userId: string, context?: SessionContext) => {
  const refreshToken = createOpaqueToken();
  const refreshTokenHash = hashOpaqueToken(refreshToken);
  const session = await prisma.session.create({
    data: {
      userId,
      refreshTokenHash,
      userAgent: context?.userAgent,
      ipAddress: context?.ipAddress,
      expiresAt: getTokenExpiryDate(env.REFRESH_TOKEN_TTL_DAYS)
    },
    select: { id: true }
  });

  return {
    refreshToken,
    sessionId: session.id
  };
};

export const authService = {
  async register(input: RegisterInput, context?: SessionContext): Promise<AuthResult> {
    const existingUser = await prisma.user.findUnique({
      where: { email: input.email }
    });
    if (existingUser) {
      throw new AppError("Email is already registered", 409);
    }

    const existingUsername = await prisma.user.findFirst({
      where: {
        profile: {
          username: input.username
        }
      },
      select: { id: true }
    });
    if (existingUsername) {
      throw new AppError("Username is already taken", 409);
    }

    const passwordHash = await hashValue(input.password);
    const user = await prisma.user.create({
      data: {
        email: input.email,
        passwordHash,
        name: input.name,
        profile: {
          create: {
            username: input.username
          }
        }
      },
      include: {
        profile: true
      }
    });

    if (!user.profile) {
      throw new AppError("Failed to create user profile", 500);
    }

    const session = await createSessionForUser(user.id, context);
    const accessToken = createAccessToken({
      sub: user.id,
      email: user.email
    });

    return {
      accessToken,
      refreshToken: `${session.sessionId}.${session.refreshToken}`,
      user: mapUser(user, user.profile.username)
    };
  },

  async login(input: LoginInput, context?: SessionContext): Promise<AuthResult> {
    const user = await prisma.user.findUnique({
      where: { email: input.email },
      include: { profile: true }
    });
    if (!user) {
      throw new AppError("Invalid email or password", 401);
    }

    const isPasswordValid = await compareHash(input.password, user.passwordHash);
    if (!isPasswordValid) {
      throw new AppError("Invalid email or password", 401);
    }

    if (!user.profile) {
      throw new AppError("Account profile is missing", 500);
    }

    const session = await createSessionForUser(user.id, context);
    const accessToken = createAccessToken({
      sub: user.id,
      email: user.email
    });

    return {
      accessToken,
      refreshToken: `${session.sessionId}.${session.refreshToken}`,
      user: mapUser(user, user.profile.username)
    };
  },

  async refresh(compoundRefreshToken: string, context?: SessionContext): Promise<AuthResult> {
    const [sessionId, token] = compoundRefreshToken.split(".");
    if (!sessionId || !token) {
      throw new AppError("Invalid refresh token format", 401);
    }

    const session = await prisma.session.findUnique({
      where: { id: sessionId },
      include: { user: { include: { profile: true } } }
    });

    if (!session || session.revokedAt || session.expiresAt < new Date()) {
      throw new AppError("Session is expired or invalid", 401);
    }

    const tokenHash = hashOpaqueToken(token);
    if (session.refreshTokenHash !== tokenHash) {
      throw new AppError("Invalid refresh token", 401);
    }

    const user = session.user;
    if (!user.profile) {
      throw new AppError("Account profile is missing", 500);
    }

    await prisma.session.update({
      where: { id: session.id },
      data: { revokedAt: new Date() }
    });

    const nextSession = await createSessionForUser(user.id, context);
    const accessToken = createAccessToken({
      sub: user.id,
      email: user.email
    });

    return {
      accessToken,
      refreshToken: `${nextSession.sessionId}.${nextSession.refreshToken}`,
      user: mapUser(user, user.profile.username)
    };
  },

  async logout(compoundRefreshToken: string): Promise<void> {
    const [sessionId, token] = compoundRefreshToken.split(".");
    if (!sessionId || !token) {
      return;
    }

    const tokenHash = hashOpaqueToken(token);
    await prisma.session.updateMany({
      where: {
        id: sessionId,
        refreshTokenHash: tokenHash,
        revokedAt: null
      },
      data: {
        revokedAt: new Date()
      }
    });
  },

  async logoutAll(userId: string): Promise<void> {
    await prisma.session.updateMany({
      where: {
        userId,
        revokedAt: null
      },
      data: {
        revokedAt: new Date()
      }
    });
  },

  async getCurrentUser(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { profile: true }
    });
    if (!user || !user.profile) {
      throw new AppError("User not found", 404);
    }

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      username: user.profile.username,
      profile: {
        bio: user.profile.bio,
        location: user.profile.location,
        website: user.profile.website,
        birthday: user.profile.birthday
      }
    };
  }
};
