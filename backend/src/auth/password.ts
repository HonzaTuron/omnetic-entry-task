import {randomBytes, scrypt, timingSafeEqual} from 'node:crypto';

/**
 * Password hashing with Node's built-in scrypt (memory-hard, no native addon).
 * Stored format: `scrypt$<N>$<r>$<p>$<salt base64>$<hash base64>`, so the cost
 * parameters can be raised later without breaking existing hashes.
 */
const N = 2 ** 15;
const R = 8;
const P = 1;
const KEY_LENGTH = 64;
const SALT_LENGTH = 16;
// scrypt needs 128 * N * r bytes (32 MiB here); Node's default ceiling is exactly that.
const MAX_MEMORY = 64 * 1024 * 1024;

function derive(password: string, salt: Buffer, n: number, r: number, p: number, length: number) {
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(password, salt, length, {N: n, r, p, maxmem: MAX_MEMORY}, (error, key) =>
      error ? reject(error) : resolve(key)
    );
  });
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(SALT_LENGTH);
  const hash = await derive(password, salt, N, R, P, KEY_LENGTH);
  return ['scrypt', N, R, P, salt.toString('base64'), hash.toString('base64')].join('$');
}

/** Hash of a random password, checked when the user does not exist (see verifyPassword). */
let dummyHash: Promise<string> | undefined;

/**
 * Checks a password against a stored hash in constant time.
 * Pass `undefined` for an unknown user: a dummy hash is still checked, so the
 * response time does not reveal which usernames exist.
 */
export async function verifyPassword(password: string, stored: string | undefined) {
  dummyHash ??= hashPassword(randomBytes(16).toString('hex'));
  const target = stored ?? (await dummyHash);

  const [algorithm, n, r, p, salt, hash] = target.split('$');
  if (algorithm !== 'scrypt' || !salt || !hash) return false;

  const expected = Buffer.from(hash, 'base64');
  const actual = await derive(
    password,
    Buffer.from(salt, 'base64'),
    Number(n),
    Number(r),
    Number(p),
    expected.length
  );
  return timingSafeEqual(actual, expected) && stored !== undefined;
}
