import {
  type CanActivate,
  type ExecutionContext,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import {Reflector} from '@nestjs/core';
import type {Request} from 'express';
import {readCookie} from '../common/cookies.js';
import {APP_CONFIG, type AppConfig} from '../config.js';
import type {UserDto} from './dto/user.dto.js';
import {IS_PUBLIC} from './public.decorator.js';
import {SessionService} from './session.service.js';

export type AuthenticatedRequest = Request & {user: UserDto};

/**
 * Global guard: every route needs a valid session cookie unless marked @Public().
 * The user is loaded from the database on every request, so logging out (or a
 * deleted account) takes effect immediately.
 */
@Injectable()
export class SessionGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly sessions: SessionService,
    @Inject(APP_CONFIG) private readonly config: AppConfig
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = readCookie(request.headers.cookie, this.config.session.cookieName);
    const user = token ? await this.sessions.findUser(token) : null;
    if (!user) throw new UnauthorizedException('Not logged in');

    request.user = user;
    return true;
  }
}
