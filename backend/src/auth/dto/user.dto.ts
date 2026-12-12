import type {UserRow} from '../../db/schema.js';

export class UserDto {
  /** @example "3f1c2a7e-5b8d-4c1e-9a2f-6d7e8f9a0b1c" */
  id: string;

  /** @example "anette" */
  username: string;

  createdAt: Date;

  static from(user: Pick<UserRow, 'id' | 'username' | 'createdAt'>): UserDto {
    return {id: user.id, username: user.username, createdAt: user.createdAt};
  }
}
