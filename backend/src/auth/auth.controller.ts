import {Body, Controller, Get, HttpCode, Inject, Post, Req, Res} from '@nestjs/common';
import {HttpAdapterHost} from '@nestjs/core';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import type {Request} from 'express';
import {readCookie} from '../common/cookies.js';
import {ErrorResponseDto} from '../common/error-response.dto.js';
import {APP_CONFIG, type AppConfig} from '../config.js';
import {AuthService} from './auth.service.js';
import {CurrentUser} from './current-user.decorator.js';
import {CredentialsDto, LoginDto} from './dto/credentials.dto.js';
import {UserDto} from './dto/user.dto.js';
import {Public} from './public.decorator.js';
import {SessionService} from './session.service.js';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly sessions: SessionService,
    private readonly adapterHost: HttpAdapterHost,
    @Inject(APP_CONFIG) private readonly config: AppConfig
  ) {}

  private cookieOptions() {
    return {
      path: '/',
      httpOnly: true,
      sameSite: 'lax' as const,
      secure: this.config.session.secureCookie,
    };
  }

  private async startSession(userId: string, res: unknown) {
    const token = await this.sessions.create(userId);
    this.adapterHost.httpAdapter.setCookie(res, this.config.session.cookieName, token, {
      ...this.cookieOptions(),
      maxAge: this.config.session.ttlSeconds,
    });
  }

  /** Creates an account and logs it in (sets the session cookie). */
  @Public()
  @Post('register')
  @ApiCreatedResponse({type: UserDto, description: 'Registered and logged in.'})
  @ApiBadRequestResponse({type: ErrorResponseDto, description: 'Invalid username or password.'})
  @ApiConflictResponse({type: ErrorResponseDto, description: 'Username is already taken.'})
  async register(
    @Body() body: CredentialsDto,
    @Res({passthrough: true}) res: unknown
  ): Promise<UserDto> {
    const user = await this.auth.register(body);
    await this.startSession(user.id, res);
    return user;
  }

  /** Logs in and sets the session cookie. */
  @Public()
  @Post('login')
  @HttpCode(200)
  @ApiOkResponse({type: UserDto, description: 'Logged in.'})
  @ApiBadRequestResponse({type: ErrorResponseDto})
  @ApiUnauthorizedResponse({type: ErrorResponseDto, description: 'Wrong username or password.'})
  async login(@Body() body: LoginDto, @Res({passthrough: true}) res: unknown): Promise<UserDto> {
    const user = await this.auth.login(body);
    await this.startSession(user.id, res);
    return user;
  }

  /** Ends the current session and clears the cookie. Succeeds even without a session. */
  @Public()
  @Post('logout')
  @HttpCode(204)
  @ApiNoContentResponse({description: 'Logged out.'})
  async logout(@Req() req: Request, @Res({passthrough: true}) res: unknown): Promise<void> {
    const token = readCookie(req.headers.cookie, this.config.session.cookieName);
    if (token) await this.sessions.destroy(token);
    this.adapterHost.httpAdapter.clearCookie(
      res,
      this.config.session.cookieName,
      this.cookieOptions()
    );
  }

  /** The logged-in user. Use it on app start to find out whether a session exists. */
  @Get('me')
  @ApiCookieAuth()
  @ApiOkResponse({type: UserDto})
  @ApiUnauthorizedResponse({type: ErrorResponseDto, description: 'Not logged in.'})
  me(@CurrentUser() user: UserDto): UserDto {
    return user;
  }
}
