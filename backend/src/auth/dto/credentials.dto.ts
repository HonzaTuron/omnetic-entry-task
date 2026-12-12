import {Transform} from 'class-transformer';
import {IsString, Length, Matches} from 'class-validator';

export class CredentialsDto {
  /**
   * 3-32 characters: letters, digits, `.`, `_` or `-`. Unique regardless of case.
   * @example "anette"
   */
  @Transform(({value}) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @Length(3, 32)
  @Matches(/^[A-Za-z0-9._-]+$/, {
    message: 'username may only contain letters, digits, ".", "_" and "-"',
  })
  username: string;

  /**
   * 8-128 characters.
   * @example "correct horse battery staple"
   */
  @IsString()
  @Length(8, 128)
  password: string;
}

/** Login accepts any non-empty credentials: length rules apply at registration only. */
export class LoginDto {
  /** @example "anette" */
  @Transform(({value}) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @Length(1, 64)
  username: string;

  /** @example "correct horse battery staple" */
  @IsString()
  @Length(1, 256)
  password: string;
}
