import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { ConfigService } from '@nestjs/config';
import { ClassificationProcessor } from '../modules/classification/classification.processor';

@Injectable()
export class EmailPollScheduler {
  private readonly logger = new Logger(EmailPollScheduler.name);

  constructor(
    private config: ConfigService,
    private processor: ClassificationProcessor,
  ) {}

  /**
   * Runs every 2 minutes by default.
   * Override with POLL_INTERVAL_CRON env variable if you need a different schedule.
   */
  @Cron('*/2 * * * *')
  async handlePolling() {
    const cron = this.config.get<string>('polling.cron');
    this.logger.debug(`⏰ Scheduled poll triggered (cron: ${cron})`);
    await this.processor.processNewEmails();
  }
}
