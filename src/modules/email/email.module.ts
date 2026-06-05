import { Module } from '@nestjs/common';
import { EmailService } from './email.service';
import { ImapService } from './imap.service';
import { MockEmailService } from './mock-email.service';

@Module({
  providers: [EmailService, ImapService, MockEmailService],
  exports: [EmailService],
})
export class EmailModule {}
