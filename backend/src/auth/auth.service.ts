import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

const ADMIN_USER = {
  email: 'admin@example.com',
  password: 'password123',
};

@Injectable()
export class AuthService {
  constructor(private jwtService: JwtService) {}

  validateUser(email: string, password: string): any {
    if (email === ADMIN_USER.email && password === ADMIN_USER.password) {
      return { email };
    }
    return null;
  }

  login(user: any) {
    const payload = { email: user.email };
    return {
      access_token: this.jwtService.sign(payload),
    };
  }
}
