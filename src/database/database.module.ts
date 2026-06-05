import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { ProcessedEmail } from './entities/processed-email.entity';
import { Notification } from './entities/notification.entity';
import * as path from 'path';
import * as fs from 'fs';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const dbPath = config.get<string>('db.path');
        // Ensure the data directory exists
        const dir = path.dirname(dbPath);
        if (!fs.existsSync(dir)) {
          fs.mkdirSync(dir, { recursive: true });
        }
        return {
          type: 'sqlite',
          database: dbPath,
          entities: [ProcessedEmail, Notification],
          synchronize: true,
          logging: false,
        };
      },
    }),
    TypeOrmModule.forFeature([ProcessedEmail, Notification]),
  ],
  exports: [TypeOrmModule],
})
export class DatabaseModule {}
