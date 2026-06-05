import {
  Controller,
  Get,
  Param,
  Patch,
  Delete,
  HttpCode,
  HttpStatus,
  ParseIntPipe,
  Post,
} from '@nestjs/common';
import { NotificationService } from '../notification/notification.service';
import { ClassificationProcessor } from '../classification/classification.processor';

@Controller('api/dashboard')
export class DashboardController {
  constructor(
    private notificationService: NotificationService,
    private classificationProcessor: ClassificationProcessor,
  ) {}

  /** GET /api/dashboard/notifications — returns all notifications sorted newest first */
  @Get('notifications')
  async getNotifications() {
    return this.notificationService.findAll();
  }

  /** GET /api/dashboard/stats — returns counts by priority and category */
  @Get('stats')
  async getStats() {
    return this.notificationService.getStats();
  }

  /** PATCH /api/dashboard/notifications/:id/read — mark a notification as read */
  @Patch('notifications/:id/read')
  async markRead(@Param('id', ParseIntPipe) id: number) {
    return this.notificationService.markAsRead(id);
  }

  /** POST /api/dashboard/poll — manually trigger an email poll */
  @Post('poll')
  @HttpCode(HttpStatus.OK)
  async triggerPoll() {
    const result = await this.classificationProcessor.processNewEmails();
    return { success: true, ...result };
  }

  /** DELETE /api/dashboard/notifications — clear all notifications */
  @Delete('notifications')
  @HttpCode(HttpStatus.NO_CONTENT)
  async clearNotifications() {
    await this.notificationService.deleteAll();
  }
}
