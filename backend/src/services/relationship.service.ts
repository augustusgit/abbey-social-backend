import { prisma } from "../db/prisma";
import { AppError } from "../utils/app-error";

const ensureUserExists = async (userId: string): Promise<void> => {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { id: true } });
  if (!user) {
    throw new AppError("User not found", 404);
  }
};

export const relationshipService = {
  async followUser(authUserId: string, targetUserId: string) {
    if (authUserId === targetUserId) {
      throw new AppError("You cannot follow yourself", 400);
    }

    await ensureUserExists(targetUserId);

    const existing = await prisma.relationship.findUnique({
      where: {
        followerId_followingId: {
          followerId: authUserId,
          followingId: targetUserId
        }
      }
    });

    if (existing) {
      return { followed: true, alreadyFollowing: true };
    }

    await prisma.relationship.create({
      data: {
        followerId: authUserId,
        followingId: targetUserId
      }
    });

    return { followed: true, alreadyFollowing: false };
  },

  async unfollowUser(authUserId: string, targetUserId: string) {
    await prisma.relationship.deleteMany({
      where: {
        followerId: authUserId,
        followingId: targetUserId
      }
    });

    return { followed: false };
  },

  async getFollowers(userId: string) {
    await ensureUserExists(userId);
    const followers = await prisma.relationship.findMany({
      where: { followingId: userId },
      include: {
        follower: {
          include: { profile: true }
        }
      },
      orderBy: { createdAt: "desc" }
    });

    return followers.map((row) => ({
      userId: row.follower.id,
      username: row.follower.profile?.username ?? "",
      name: row.follower.name,
      followedAt: row.createdAt
    }));
  },

  async getFollowing(userId: string) {
    await ensureUserExists(userId);
    const following = await prisma.relationship.findMany({
      where: { followerId: userId },
      include: {
        following: {
          include: { profile: true }
        }
      },
      orderBy: { createdAt: "desc" }
    });

    return following.map((row) => ({
      userId: row.following.id,
      username: row.following.profile?.username ?? "",
      name: row.following.name,
      followedAt: row.createdAt
    }));
  },

  async getMyRelationshipStats(userId: string) {
    const [followerCount, followingCount] = await Promise.all([
      prisma.relationship.count({
        where: { followingId: userId }
      }),
      prisma.relationship.count({
        where: { followerId: userId }
      })
    ]);

    return {
      followerCount,
      followingCount
    };
  }
};
