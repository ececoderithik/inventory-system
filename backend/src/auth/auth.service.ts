import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { UserService } from '../user/user.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly userService: UserService,
  ) {}

  async register(dto: RegisterDto) {
    const password = await argon2.hash(dto.password);
    const user = await this.userService.createUser({
      email: dto.email,
      password,
      role: dto.role,
    });

    return {
      message: 'Registered successfully',
      user,
    };
  }

  async login(dto: LoginDto) {
    const user = await this.userService.getByEmailWithPassword(dto.email);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    if (!user.isActive) {
      throw new BadRequestException('User is inactive');
    }

    const validPassword = await argon2.verify(user.password, dto.password);
    if (!validPassword) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const accessToken = await this.jwtService.signAsync({
      sub: String(user._id),
      email: user.email,
      role: user.role,
    });

    return {
      access_token: accessToken,
      user: {
        id: String(user._id),
        email: user.email,
        role: user.role,
        isActive: user.isActive,
      },
    };
  }
}
