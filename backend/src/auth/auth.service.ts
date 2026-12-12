import {ConflictException, Inject, Injectable, UnauthorizedException} from '@nestjs/common';
import {eq, sql} from 'drizzle-orm';
import {isUniqueViolation} from '../common/database-errors.js';
import {DB, type Database} from '../db/database.module.js';
import {users} from '../db/schema.js';
import type {CredentialsDto, LoginDto} from './dto/credentials.dto.js';
import {UserDto} from './dto/user.dto.js';
import {hashPassword, verifyPassword} from './password.js';

@Injectable()
export class AuthService {
  constructor(@Inject(DB) private readonly db: Database) {}

  async register({username, password}: CredentialsDto): Promise<UserDto> {
    const passwordHash = await hashPassword(password);
    try {
      // Insert and let the unique index decide: "check, then insert" would race.
      const [user] = await this.db.insert(users).values({username, passwordHash}).returning();
      return UserDto.from(user);
    } catch (error) {
      if (isUniqueViolation(error)) throw new ConflictException('Username is already taken');
      throw error;
    }
  }

  /** Same answer for an unknown username and a wrong password, in the same time. */
  async login({username, password}: LoginDto): Promise<UserDto> {
    const [user] = await this.db
      .select()
      .from(users)
      .where(eq(sql`lower(${users.username})`, username.toLowerCase()))
      .limit(1);

    const valid = await verifyPassword(password, user?.passwordHash);
    if (!user || !valid) throw new UnauthorizedException('Invalid username or password');
    return UserDto.from(user);
  }
}
