import { prisma } from '@repo/prisma/db';
import type { Prisma } from '@repo/prisma/db';
import type { UpdateProfileInput } from '@repo/zod-validation/types';

const profileSelect = {
  id: true,
  userId: true,
  year: true,
  stream: true,
  campus: true,
  languages: true,
  keywords: true,
  skills: true,
  gigsCompleted: true,
  onTimePercent: true,
  averageRating: true,
  ratedByCount: true,
  earnedTotal: true,

  user: {
    select: {
      id: true,
      name: true,
      image: true,
    },
  },
} satisfies Prisma.ProfileSelect;

export const profileRepository = {
  getOrCreateProfile: async (userId: string) => {
    return prisma.profile.upsert({
      where: { userId },
      create: { userId },
      update: {},
      select: profileSelect,
    });
  },

  updateProfile: async (
    userId: string,
    data: UpdateProfileInput
  ) => {
    return prisma.profile.upsert({
      where: { userId },
      create: {
        userId,
        ...data,
        keywords: data.keywords as Prisma.InputJsonValue,
      },
      update: {
        ...data,
        keywords: data.keywords as Prisma.InputJsonValue,
      },
      select: profileSelect,
    });
  },
};