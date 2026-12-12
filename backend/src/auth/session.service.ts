import {Inject, Injectable} from '@nestjs/common';
import {and, eq, gt, lte} from 'drizzle-orm';
import {createHash, randomBytes} from 'node:crypto';
import {APP_CONFIG, type AppConfig} from '../config.js';
import {DB, type Database} from '../db/database.module.js';
import {sessions, users} from '../db/schema.js';
import {UserDto} from './dto/user.dto.js';

/**
 * Server-side sessions. The browser holds a random 256-bit token in an HttpOnly
 * cookie; the database stores only its SHA-256, so a leaked database dump
 * cannot be replayed as a cookie. Logging out deletes the row, which ends the
 * session immediately (unlike a stateless JWT).
 */
@Injectable()
export class SessionService {
  constructor(
    @Inject(DB) private readonly db: Database,
    @Inject(APP_CONFIG) private readonly config: AppConfig
  ) {}

  private static hash(token: string) {
    return createHash('sha256').update(token).digest('hex');
  }

  /** Starts a session and returns the token to put in the cookie. */
  async create(userId: string): Promise<string> {
    const token = randomBytes(32).toString('base64url');
    const expiresAt = new Date(Date.now() + this.config.session.ttlSeconds * 1000);

    // Housekeeping: drop this user's expired sessions while we are here.
    await this.db
      .delete(sessions)
      .where(and(eq(sessions.userId, userId), lte(sessions.expiresAt, new Date())));
    await this.db
      .insert(sessions)
      .values({tokenHash: SessionService.hash(token), userId, expiresAt});
    return token;
  }

  /** The user owning a live session, or null for an unknown or expired token. */
  async findUser(token: string): Promise<UserDto | null> {
    const [row] = await this.db
      .select({id: users.id, username: users.username, createdAt: users.createdAt})
      .from(sessions)
      .innerJoin(users, eq(users.id, sessions.userId))
      .where(
        and(eq(sessions.tokenHash, SessionService.hash(token)), gt(sessions.expiresAt, new Date()))
      )
      .limit(1);
    return row ? UserDto.from(row) : null;
  }

  async destroy(token: string): Promise<void> {
    await this.db.delete(sessions).where(eq(sessions.tokenHash, SessionService.hash(token)));
  }
}
