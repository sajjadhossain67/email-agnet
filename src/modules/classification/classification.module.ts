import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ClassificationProcessor } from './classification.processor';
import { EmailModule } from '../email/email.module';
import { AiModule } from '../ai/ai.module';
import { NotificationModule } from '../notification/notification.module';
import { ProcessedEmail } from '../../database/entities/processed-email.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([ProcessedEmail]),
    EmailModule,
    AiModule,
    NotificationModule,
  ],
  providers: [ClassificationProcessor],
  exports: [ClassificationProcessor],
})
export class ClassificationModule {}
