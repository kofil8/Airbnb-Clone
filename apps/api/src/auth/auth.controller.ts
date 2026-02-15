import { Body, Controller, Get, Post } from '@nestjs/common';
import { z } from 'zod';
import { AuthService } from './auth.service';

const signupSchema = z.object({ email: z.string().email(), password: z.string().min(8), name: z.string() });
const loginSchema = z.object({ email: z.string().email(), password: z.string() });

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('signup')
  async signup(@Body() body: unknown) {
    const payload = signupSchema.parse(body);
    const token = await this.authService.signup(payload.email, payload.password, payload.name);
    return { accessToken: token };
  }

  @Post('login')
  async login(@Body() body: unknown) {
    const payload = loginSchema.parse(body);
    const token = await this.authService.login(payload.email, payload.password);
    return { accessToken: token };
  }

  @Post('oauth/google')
  oauthGoogle() {
    return { message: 'Google OAuth is configured in web/NextAuth and exchanged server-side as needed.' };
  }

  @Post('logout')
  logout() {
    return { ok: true };
  }

  @Get('me')
  me() {
    return { message: 'JWT-authenticated profile endpoint placeholder' };
  }
}
