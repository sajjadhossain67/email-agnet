import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EmailService } from '../email/email.service';
import { AiService } from '../ai/ai.service';
import { NotificationService } from '../notification/notification.service';
import { ProcessedEmail } from '../../database/entities/processed-email.entity';

@Injectable()
export class ClassificationProcessor {
  private readonly logger = new Logger(ClassificationProcessor.name);

  constructor(
    private emailService: EmailService,
    private aiService: AiService,
    private notificationService: NotificationService,
    @InjectRepository(ProcessedEmail)
    private processedRepo: Repository<ProcessedEmail>,
  ) {}

  async processNewEmails(): Promise<{ processed: number; important: number; skipped: number }> {
    this.logger.log('🔍 Polling for new emails...');

    let emails = [];
    try {
      emails = await this.emailService.fetchEmails();
    } catch (err) {
      this.logger.error(`Failed to fetch emails: ${err.message}`);
      return { processed: 0, important: 0, skipped: 0 };
    }

    this.logger.log(`📬 Fetched ${emails.length} email(s)`);

    let importantCount = 0;
    let skippedCount = 0;

    for (const email of emails) {
      // --- Duplicate prevention ---
      const exists = await this.processedRepo.findOne({
        where: { messageId: email.messageId },
      });

      if (exists) {
        this.logger.debug(`⏭️  Already processed: ${email.messageId}`);
        skippedCount++;
        continue;
      }

      // --- AI Classification ---
      let classification;
      try {
        classification = await this.aiService.classify(email);
      } catch (err) {
        this.logger.error(
          `❌ AI classification failed for "${email.subject}": ${err.message}`,
        );
        // Mark processed to avoid infinite retry loops
        await this.markProcessed(email.messageId);
        continue;
      }

      // --- Store notification if important ---
      if (classification.important) {
        await this.notificationService.create({
          from: email.from,
          subject: email.subject,
          priority: classification.priority,
          category: classification.category,
          reason: classification.reason,
          bodyPreview: email.body.substring(0, 300),
          receivedAt: email.receivedAt,
        });
        importantCount++;
        this.logger.log(
          `✅ IMPORTANT [${classification.priority}] "${email.subject}" from ${email.from} → ${classification.category}`,
        );
      } else {
        this.logger.debug(
          `🔕 Ignored: "${email.subject}" → ${classification.category}`,
        );
      }

      // --- Mark as processed ---
      await this.markProcessed(email.messageId);
    }

    if (emails.length > 0) {
      this.logger.log(
        `📊 Summary: ${emails.length} fetched | ${importantCount} important | ${skippedCount} duplicates`,
      );
    }

    return { processed: emails.length, important: importantCount, skipped: skippedCount };
  }

  private async markProcessed(messageId: string): Promise<void> {
    try {
      const processed = this.processedRepo.create({ messageId });
      await this.processedRepo.save(processed);
    } catch (err) {
      // Unique constraint violation = already exists, safe to ignore
      if (!err.message?.includes('UNIQUE')) {
        this.logger.error(`Failed to mark ${messageId} as processed: ${err.message}`);
      }
    }
  }
}
