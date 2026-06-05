import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import configuration from './common/config/configuration';
import { DatabaseModule } from './database/database.module';
import { EmailModule } from './modules/email/email.module';
import { AiModule } from './modules/ai/ai.module';
import { NotificationModule } from './modules/notification/notification.module';
import { ClassificationModule } from './modules/classification/classification.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { EmailPollScheduler } from './scheduler/email-poll.scheduler';

@Module({
  imports: [
    // Config
    ConfigModule.forRoot({
      load: [configuration],
      isGlobal: true,
      envFilePath: '.env',
    }),

    // Scheduler
    ScheduleModule.forRoot(),

    // Feature modules
    DatabaseModule,
    EmailModule,
    AiModule,
    NotificationModule,
    ClassificationModule,
    DashboardModule,
  ],
  providers: [EmailPollScheduler],
})
export class AppModule {}
