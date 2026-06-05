import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ImapService } from './imap.service';
import { MockEmailService } from './mock-email.service';
import { RawEmail } from '../../common/interfaces/email.interface';

@Injectable()
export class EmailService implements OnModuleInit {
  private readonly logger = new Logger(EmailService.name);
  private sourceType: string;

  constructor(
    private config: ConfigService,
    private imapService: ImapService,
    private mockService: MockEmailService,
  ) {}

  async onModuleInit() {
    this.sourceType = this.config.get<string>('email.sourceType') || 'mock';
    this.logger.log(`📧 Email source: ${this.sourceType.toUpperCase()}`);

    if (this.sourceType === 'mock') {
      await this.mockService.loadMockData();
    }
  }

  async fetchEmails(): Promise<RawEmail[]> {
    if (this.sourceType === 'imap') {
      return this.imapService.fetchUnseenEmails();
    }
    return this.mockService.fetchNewEmails();
  }
}
