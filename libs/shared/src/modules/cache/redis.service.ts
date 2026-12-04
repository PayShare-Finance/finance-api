import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import Redis from 'ioredis';

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private readonly client: Redis;
  private readonly logger = new Logger(RedisService.name);

  constructor() {
    this.client = new Redis(
      process.env.REDIS_URL ?? 'redis://localhost:6379',
      {
        enableOfflineQueue: false,

        db: Number(
          process.env.REDIS_CACHE_DATABASE ?? '0',
        ),

        retryStrategy(times) {
          if (times >= 20) {
            return null;
          }

          return Math.min(times * 100, 2000);
        },
      },
    );
  }

  onModuleInit() {
    this.client.on('error', (error: Error) => {
      this.logger.error(
        `Erro no Redis: ${error.message}`,
      );
    });

    this.client.on('connect', () => {
      this.logger.log('Redis conectado.');
    });

    this.client.on('reconnecting', () => {
      this.logger.warn('Redis tentando reconectar.');
    });

    this.client.on('ready', () => {
      this.logger.log('Redis está pronto.');
    });

    this.client.on('end', () => {
      this.logger.warn('Cliente Redis foi finalizado.');
    });
  }

  async onModuleDestroy() {
    await this.client.quit();
  }
 
  getClient(): Redis {
    return this.client;
  }

  public get(key: string): Promise<string | null> {
    return this.client.get(key);
  }

  public mget(keys: string[]): Promise<(string | null)[]> {
    return this.client.mget(keys);
  }

  public set(
    key: string,
    value: string | number,
    options?: { ttl: number },
  ): Promise<string> {
    if (options?.ttl) {
      return this.client.set(key, value, 'EX', options.ttl);
    } else {
      return this.client.set(key, value);
    }
  }

  public async deleteKeysWithPrefix(prefix: string): Promise<void> {
    let cursor = '0';

    do {
      const [nextCursor, keys] = await this.client.scan(
        cursor,
        'MATCH',
        `${prefix}*`,
      );
      cursor = nextCursor;

      if (keys.length > 0) {
        await this.client.del(...keys);
      }
    } while (cursor !== '0');
  }

  public delete(key: string): Promise<number> {
    return this.client.del(key);
  }

  public async exists(key: string): Promise<boolean> {
    const result = await this.client.exists(key);

    return result === 1;
  }

  public getSet(key: string): Promise<string[]> {
    return this.client.smembers(key);
  }

  public async getSetMember(key: string, member: string): Promise<boolean> {
    const result = await this.client.sismember(key, member);

    return result === 1;
  }

  public async setSet(
    key: string,
    members: Array<string | number>,
    options?: { ttl?: number },
  ): Promise<void> {
    const multi = this.client.multi();
    multi.del(key);
    if (members.length > 0) {
      const parsedMembers = members.map((m) => String(m));
      multi.sadd(key, ...parsedMembers);
    }
    if (options?.ttl) {
      multi.expire(key, options.ttl);
    }
    await multi.exec();
  }

  public addToSet(
    key: string,
    members: Array<string | number>,
  ): Promise<number> {
    const parsedMembers = members.map((m) => String(m));

    return this.client.sadd(key, ...parsedMembers);
  }

  public removeFromSet(
    key: string,
    members: Array<string | number>,
  ): Promise<number> {
    const parsedMembers = members.map((m) => String(m));

    return this.client.srem(key, ...parsedMembers);
  }

  public expire(key: string, ttlSeconds: number): Promise<number> {
    return this.client.expire(key, ttlSeconds);
  }

  public publish(channel: string, message: string): Promise<number> {
    return this.client.publish(channel, message);
  }
}
