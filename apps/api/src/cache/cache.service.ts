import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Redis } from "ioredis";

@Injectable()
export class CacheService {
  private client: Redis | null = null;

  constructor(private readonly config: ConfigService) {
    const redisUrl = this.config.get<string>("redisUrl");
    if (!redisUrl) return;

    this.client = new Redis(redisUrl, { lazyConnect: true });
    this.client.on("error", (err: Error) => {
      console.warn("Redis error:", err.message);
    });
    this.client.connect().catch((err: Error) => {
      console.warn("Redis connect failed:", err.message);
    });
  }

  isEnabled() {
    return Boolean(this.config.get<string>("redisUrl"));
  }

  async getJson<T>(key: string): Promise<T | null> {
    if (!this.client) return null;
    try {
      const raw = await this.client.get(key);
      if (!raw) return null;
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  }

  async setJson(key: string, value: unknown, ttlSeconds?: number) {
    if (!this.client) return;
    const ttl = ttlSeconds ?? this.config.get<number>("cacheTtlSeconds", 30);
    try {
      await this.client.set(key, JSON.stringify(value), "EX", ttl);
    } catch {
      // Ignore cache write errors.
    }
  }

  async invalidateEventCaches(eventId?: string) {
    if (!this.client) return;
    const keys = ["events:list"];
    if (eventId) keys.push(`events:${eventId}`);
    try {
      await this.client.del(keys);
    } catch {
      // Ignore cache invalidation errors.
    }
  }

  async invalidateAllEventCaches() {
    if (!this.client) return;
    try {
      const keys = await this.client.keys("events:*");
      if (keys.length > 0) {
        await this.client.del(keys);
      }
    } catch {
      // Ignore cache invalidation errors.
    }
  }
}
