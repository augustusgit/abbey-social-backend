import { prisma } from "../db/prisma";
import { AppError } from "../utils/app-error";

type UpdateAccountInput = {
  name?: string;
  username?: string;
  bio?: string | null;
  location?: string | null;
  website?: string | null;
  birthday?: string | null;
};

export const accountService = {
  async getMyAccount(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { profile: true }
    });

    if (!user || !user.profile) {
      throw new AppError("Account not found", 404);
    }

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      username: user.profile.username,
      bio: user.profile.bio,
      location: user.profile.location,
      website: user.profile.website,
      birthday: user.profile.birthday
    };
  },

  async updateMyAccount(userId: string, input: UpdateAccountInput) {
    const existing = await prisma.user.findUnique({
      where: { id: userId },
      include: { profile: true }
    });

    if (!existing || !existing.profile) {
      throw new AppError("Account not found", 404);
    }

    if (input.username && input.username !== existing.profile.username) {
      const usernameConflict = await prisma.user.findFirst({
        where: {
          profile: {
            username: input.username
          }
        },
        select: { id: true }
      });
      if (usernameConflict) {
        throw new AppError("Username is already taken", 409);
      }
    }

    const hasBirthdayField = Object.prototype.hasOwnProperty.call(input, "birthday");
    let birthdayValue: Date | null | undefined;
    if (hasBirthdayField) {
      birthdayValue = input.birthday ? new Date(input.birthday) : null;
      if (birthdayValue instanceof Date && Number.isNaN(birthdayValue.getTime())) {
        throw new AppError("Invalid birthday format", 422);
      }
    }

    const updated = await prisma.user.update({
      where: { id: userId },
      data: {
        name: input.name ?? existing.name,
        profile: {
          update: {
            username: input.username ?? existing.profile.username,
            bio: input.bio ?? existing.profile.bio,
            location: input.location ?? existing.profile.location,
            website: input.website ?? existing.profile.website,
            birthday: hasBirthdayField ? birthdayValue : existing.profile.birthday
          }
        }
      },
      include: { profile: true }
    });

    if (!updated.profile) {
      throw new AppError("Account profile not found", 500);
    }

    return {
      id: updated.id,
      email: updated.email,
      name: updated.name,
      username: updated.profile.username,
      bio: updated.profile.bio,
      location: updated.profile.location,
      website: updated.profile.website,
      birthday: updated.profile.birthday
    };
  },

  async getPublicAccountByUserId(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: true,
        _count: {
          select: {
            followers: true,
            following: true
          }
        }
      }
    });

    if (!user || !user.profile) {
      throw new AppError("User not found", 404);
    }

    return {
      id: user.id,
      name: user.name,
      username: user.profile.username,
      bio: user.profile.bio,
      location: user.profile.location,
      website: user.profile.website,
      followerCount: user._count.followers,
      followingCount: user._count.following
    };
  }
};
