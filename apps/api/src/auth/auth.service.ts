import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import * as argon2 from 'argon2';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async signup(email: string, password: string, name: string) {
    const hash = await argon2.hash(password);
    const user = await this.prisma.user.create({ data: { email, password_hash: hash, name } });
    return this.jwt.sign({ sub: user.id, role: user.role, email: user.email });
  }

  async login(email: string, password: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user?.password_hash || !(await argon2.verify(user.password_hash, password))) {
      throw new UnauthorizedException('Invalid credentials');
    }
    return this.jwt.sign({ sub: user.id, role: user.role, email: user.email });
  }
}
