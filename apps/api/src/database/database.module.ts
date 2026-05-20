import { Global, Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { createDb, type Database } from "@repo/database";

export const DATABASE = Symbol("DATABASE");

@Global()
@Module({
  imports: [ConfigModule],
  providers: [
    {
      provide: DATABASE,
      inject: [ConfigService],
      useFactory: (config: ConfigService): Database => {
        const url = config.get<string>("databaseUrl");
        if (!url) {
          throw new Error("DATABASE_URL is required");
        }
        return createDb(url);
      },
    },
  ],
  exports: [DATABASE],
})
export class DatabaseModule {}
