import { Module } from '@nestjs/common';
import { DashboardController } from './dashboard.controller';
import { NotificationModule } from '../notification/notification.module';
import { ClassificationModule } from '../classification/classification.module';

@Module({
  imports: [NotificationModule, ClassificationModule],
  controllers: [DashboardController],
})
export class DashboardModule {}
