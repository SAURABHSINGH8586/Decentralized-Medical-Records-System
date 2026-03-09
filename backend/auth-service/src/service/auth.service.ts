import bcrypt from 'bcrypt';
import { prisma } from '../config/database';
import { signToken } from '@trackit/shared';
import { ValidationError, NotFoundError, UnauthorizedError } from '@trackit/shared';
import { RegisterDto, LoginDto } from '../dto/auth.dto';
import { createLogger } from '@trackit/shared';

const logger = createLogger('auth-service');

export class AuthService {
  async register(data: RegisterDto) {
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (existingUser) {
      throw new ValidationError('User with this email already exists');
    }

    const passwordHash = await bcrypt.hash(data.password, 10);

    const user = await prisma.user.create({
      data: {
        email: data.email,
        passwordHash,
        role: data.role,
        ...(data.role === 'DRIVER' && data.name && {
          driverProfile: {
            create: {
              name: data.name,
              phone: data.phone,
              licenseNumber: data.licenseNumber,
            },
          },
        }),
      },
      include: {
        driverProfile: true,
      },
    });

    logger.info(`User registered: ${user.email} (${user.role})`);

    const token = signToken({
      sub: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        profile: user.driverProfile,
      },
      token,
    };
  }

  async login(data: LoginDto) {
    const user = await prisma.user.findUnique({
      where: { email: data.email },
      include: { driverProfile: true },
    });

    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const isValid = await bcrypt.compare(data.password, user.passwordHash);
    if (!isValid) {
      throw new UnauthorizedError('Invalid email or password');
    }

    logger.info(`User logged in: ${user.email}`);

    const token = signToken({
      sub: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        profile: user.driverProfile,
      },
      token,
    };
  }

  async getMe(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { driverProfile: true },
    });

    if (!user) {
      throw new NotFoundError('User not found');
    }

    return {
      id: user.id,
      email: user.email,
      role: user.role,
      profile: user.driverProfile,
    };
  }
}
