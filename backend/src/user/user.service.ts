import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { UserRepository } from './user.repository';
import { type UserRole } from './schemas/user.schema';

export type SafeUser = {
  id: string;
  email: string;
  role: UserRole;
  isActive: boolean;
};

@Injectable()
export class UserService {
  constructor(private readonly userRepository: UserRepository) {}

  async createUser(input: {
    email: string;
    password: string;
    role: UserRole;
  }): Promise<SafeUser> {
    const existing = await this.userRepository.findByEmail(input.email);
    if (existing) {
      throw new BadRequestException('Email already registered');
    }

    const user = await this.userRepository.createUser({
      email: input.email,
      password: input.password,
      role: input.role,
      isActive: true,
    });

    return this.toSafeUser(user);
  }

  async getByEmailWithPassword(email: string) {
    return this.userRepository.findByEmail(email);
  }

  async getActiveUserById(userId: string): Promise<SafeUser> {
    const user = await this.userRepository.findById(userId);
    if (!user || !user.isActive) {
      throw new NotFoundException('User not found or inactive');
    }
    return this.toSafeUser(user);
  }

  async listActiveUsers(): Promise<SafeUser[]> {
    const users = await this.userRepository.findAllActive();
    return users.map((user) => ({
      id: String(user._id),
      email: user.email,
      role: user.role,
      isActive: user.isActive,
    }));
  }

  private toSafeUser(user: {
    _id: unknown;
    email: string;
    role: UserRole;
    isActive: boolean;
  }): SafeUser {
    return {
      id: String(user._id),
      email: user.email,
      role: user.role,
      isActive: user.isActive,
    };
  }
}
