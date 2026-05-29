import { PrismaClient } from '@prisma/client';

// Initialize Prisma Client
const prismaClientSingleton = () => {
  return new PrismaClient();
};

declare global {
  // eslint-disable-next-line no-var
  var prisma: undefined | ReturnType<typeof prismaClientSingleton>;
}

const prisma = globalThis.prisma ?? prismaClientSingleton();

if (process.env.NODE_ENV !== 'production') globalThis.prisma = prisma;

export default prisma;
export { prisma };

// User related functions
export async function createUser(data: any) {
  return prisma.user.create({ data });
}

export async function findUserByEmail(email: string) {
  return prisma.user.findUnique({
    where: { email },
  });
}

export async function findUserById(id: number | string) {
  try {
    const userId = typeof id === 'string' ? parseInt(id, 10) : id;
    if (isNaN(userId)) {
      return null;
    }
    return await prisma.user.findUnique({
      where: { id: userId },
    });
  } catch (error) {
    console.error('Error in findUserById:', error);
    return null;
  }
}

// Health Assessment related functions
export async function createHealthAssessment(data: any) {
  return prisma.healthAssessment.create({
    data: data,
  });
}

export async function getHealthAssessmentsByUserId(userId: number) {
  return prisma.healthAssessment.findMany({
    where: { userId },
  });
}

export async function getHealthAssessmentById(id: number) {
  return prisma.healthAssessment.findUnique({
    where: { id },
  });
}

export async function getHealthAssessments() {
  return prisma.healthAssessment.findMany({
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  });
}

// Contact Message related functions
export async function createContactMessage(data: any) {
  const { userId, ...messageData } = data;
  return prisma.contactMessage.create({
    data: {
      ...messageData,
      ...(userId && {
        user: {
          connect: { id: userId },
        },
      }),
    },
  });
}

export async function getContactMessages() {
  return prisma.contactMessage.findMany({
    include: {
      user: {
        select: {
          name: true,
          email: true,
        },
      },
    },
    orderBy: {
      sentAt: 'desc',
    },
  });
}

// Analytics functions
export interface AnemiaStats {
  totalAssessments: number;
  positiveCases: number;
  negativeCases: number;
  genderStats: Array<{
    gender: string;
    count: number;
  }>;
  ageGroups: Array<{
    ageGroup: string;
    count: number;
    positiveCases: number;
  }>;
  smokingStats: Array<{
    smokingStatus: string;
    count: number;
    positiveCases: number;
  }>;
  alcoholStats: Array<{
    alcoholConsumption: string;
    count: number;
    positiveCases: number;
  }>;
}

export async function getAnemiaStats(): Promise<AnemiaStats> {
  try {
    // Get total assessments
    const totalAssessments = await prisma.healthAssessment.count();
    
    // Get positive cases (assuming 'Anemic' is the prediction result for positive cases)
    const positiveCases = await prisma.healthAssessment.count({
      where: {
        predictionResult: 'Anemic',
      },
    });

    // Get gender distribution
    const genderStats = await prisma.healthAssessment.groupBy({
      by: ['gender'],
      _count: true,
    });

    // Get smoking statistics
    const smokingStats = await prisma.healthAssessment.groupBy({
      by: ['smokingStatus'],
      _count: true,
    });

    // Get alcohol consumption statistics
    const alcoholStats = await prisma.healthAssessment.groupBy({
      by: ['alcoholConsumption'],
      _count: true,
    });

    // Get age group distribution
    const ageGroups = await prisma.$queryRaw`
      SELECT 
        CASE
          WHEN age < 18 THEN 'Under 18'
          WHEN age BETWEEN 18 AND 30 THEN '18-30'
          WHEN age BETWEEN 31 AND 50 THEN '31-50'
          ELSE '50+'
        END as "ageGroup",
        COUNT(*) as count,
        SUM(CASE WHEN "prediction_result" = 'Anemic' THEN 1 ELSE 0 END) as "positiveCases"
      FROM "health_assessment"
      GROUP BY "ageGroup"
      ORDER BY "ageGroup"
    `;

    return {
      totalAssessments,
      positiveCases,
      negativeCases: totalAssessments - positiveCases,
      genderStats: genderStats.map((stat: any) => ({
        gender: stat.gender || 'Unknown',
        count: stat._count,
      })),
      smokingStats: smokingStats.map((stat: any) => ({
        smokingStatus: stat.smokingStatus || 'Unknown',
        count: stat._count,
        positiveCases: 0, // Will be calculated separately if needed
      })),
      alcoholStats: alcoholStats.map((stat: any) => ({
        alcoholConsumption: stat.alcoholConsumption || 'Unknown',
        count: stat._count,
        positiveCases: 0, // Will be calculated separately if needed
      })),
      ageGroups: (ageGroups as any[]).map((group: any) => ({
        ageGroup: group.ageGroup,
        count: Number(group.count),
        positiveCases: Number(group.positiveCases || 0),
      })),
    };
  } catch (error) {
    console.error('Error in getAnemiaStats:', error);
    // Return default values in case of error
    return {
      totalAssessments: 0,
      positiveCases: 0,
      negativeCases: 0,
      genderStats: [],
      smokingStats: [],
      alcoholStats: [],
      ageGroups: [],
    };
  }
}
