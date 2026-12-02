import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CheckinModule } from './checkin/checkin.module';
import { CheckinGuardia } from './checkin/entities/checkin-guardia.entity';
import { HealthController } from './health.controller';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const databaseUrl = config.get<string>('DATABASE_URL');
        const useSsl =
          config.get<string>('DB_SSL', databaseUrl ? 'true' : 'false') ===
          'true';
        const synchronize =
          config.get<string>('DB_SYNCHRONIZE', 'true') === 'true';

        if (databaseUrl) {
          return {
            type: 'postgres' as const,
            url: databaseUrl,
            entities: [CheckinGuardia],
            synchronize,
            ssl: useSsl ? { rejectUnauthorized: false } : false,
          };
        }

        return {
          type: 'postgres' as const,
          host: config.get<string>('DB_HOST', 'localhost'),
          port: parseInt(config.get<string>('DB_PORT', '5432'), 10),
          username: config.get<string>('DB_USER', 'postgres'),
          password: config.get<string>('DB_PASS', 'postgres'),
          database: config.get<string>('DB_NAME', 'checkin_guardia'),
          entities: [CheckinGuardia],
          synchronize,
          ssl: useSsl ? { rejectUnauthorized: false } : false,
        };
      },
    }),
    CheckinModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
