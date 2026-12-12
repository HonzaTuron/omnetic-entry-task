/**
 * Application configuration, read once from environment variables.
 * Every value has a development default so `npm run start:dev` works next to
 * the docker-compose database; invalid values stop the app at startup.
 */
export interface AppConfig {
  port: number;
  databaseUrl: string;
  migrationsFolder: string;
  todoKey: {
    /** Upper-case letters put in front of every todo key, e.g. `ZEN`. */
    prefix: string;
    /** Minimum number of digits; the number is left-padded with zeros. */
    digits: number;
  };
  session: {
    cookieName: string;
    /** Session lifetime in seconds. */
    ttlSeconds: number;
    /** Send the cookie only over HTTPS. Must be true in production. */
    secureCookie: boolean;
  };
  /** Origins (scheme://host[:port]) allowed to send state-changing cross-origin requests. */
  trustedOrigins: string[];
}

export const APP_CONFIG = Symbol('APP_CONFIG');

type Env = Record<string, string | undefined>;

function integer(env: Env, name: string, fallback: number, min: number, max: number): number {
  const raw = env[name];
  if (raw === undefined || raw === '') return fallback;
  const value = Number(raw);
  if (!Number.isInteger(value) || value < min || value > max) {
    throw new Error(`${name} must be an integer between ${min} and ${max}, got "${raw}"`);
  }
  return value;
}

function boolean(env: Env, name: string, fallback: boolean): boolean {
  const raw = env[name];
  if (raw === undefined || raw === '') return fallback;
  if (raw === 'true' || raw === '1') return true;
  if (raw === 'false' || raw === '0') return false;
  throw new Error(`${name} must be "true" or "false", got "${raw}"`);
}

export function loadConfig(env: Env = process.env): AppConfig {
  const prefix = env.TODO_KEY_PREFIX ?? 'ZEN';
  if (!/^[A-Z]{1,10}$/.test(prefix)) {
    throw new Error(`TODO_KEY_PREFIX must be 1-10 upper-case letters, got "${prefix}"`);
  }

  return {
    port: integer(env, 'PORT', 3000, 1, 65535),
    databaseUrl: env.DATABASE_URL ?? 'postgres://zentask:zentask@localhost:5432/zentask',
    migrationsFolder: env.MIGRATIONS_FOLDER ?? 'drizzle',
    todoKey: {
      prefix,
      digits: integer(env, 'TODO_KEY_DIGITS', 5, 1, 12),
    },
    session: {
      cookieName: env.SESSION_COOKIE_NAME ?? 'zentask_session',
      ttlSeconds: integer(env, 'SESSION_TTL_SECONDS', 60 * 60 * 24 * 7, 60, 60 * 60 * 24 * 365),
      secureCookie: boolean(env, 'SESSION_COOKIE_SECURE', false),
    },
    trustedOrigins: (env.TRUSTED_ORIGINS ?? 'http://localhost:5173')
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean),
  };
}
