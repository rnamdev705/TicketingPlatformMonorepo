export default () => ({
  port: parseInt(process.env.PORT ?? "3001", 10),
  databaseUrl: process.env.DATABASE_URL ?? "",
  redisUrl: process.env.REDIS_URL ?? "",
  cacheTtlSeconds: parseInt(process.env.CACHE_TTL_SECONDS ?? "30", 10),
  adminApiKey: process.env.ADMIN_API_KEY ?? "dev-admin-key",
  nodeEnv: process.env.NODE_ENV ?? "development",
});
