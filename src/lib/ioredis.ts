import { Redis } from 'ioredis';

const VALKEY_URL = process.env.VALKEY_URL;

const createValkeyInstance = () => {
  if (!VALKEY_URL) {
    // eslint-disable-next-line no-console
    console.warn('Missing VALKEY_URL environment variable. Results will not be cached.');
    return;
  }

  const redis = new Redis(VALKEY_URL, {
    retryStrategy: () => null, // If connection fails, let's not try to reconnect automatically and spam errors.
  });

  redis.on('error', () => {
    // eslint-disable-next-line no-console
    console.warn(
      'Creating Valkey instance failed. Results will not cached. Make sure your VALKEY_URL environment variable points to a running Aiven for Valkey™ instance and restart your application.',
    );
  });

  return redis;
};

const valkey = createValkeyInstance();

export default valkey;
