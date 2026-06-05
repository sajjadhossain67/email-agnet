import { Injectable, Logger } from '@nestjs/common';
import { RawEmail } from '../../common/interfaces/email.interface';
import * as fs from 'fs/promises';
import * as path from 'path';

@Injectable()
export class MockEmailService {
  private readonly logger = new Logger(MockEmailService.name);
  private lastIndex = 0;
  private emails: RawEmail[] = [];
  private loaded = false;

  async loadMockData(): Promise<void> {
    const filePath = path.join(process.cwd(), 'mock-data', 'emails.json');
    try {
      const content = await fs.readFile(filePath, 'utf-8');
      const raw = JSON.parse(content);
      this.emails = raw.map((e: any) => ({
        ...e,
        receivedAt: new Date(e.receivedAt),
      }));
      this.loaded = true;
      this.logger.log(`✅ Loaded ${this.emails.length} mock emails`);
    } catch (err) {
      this.logger.warn(`Could not load mock data from ${filePath}: ${err.message}`);
      this.emails = [];
      this.loaded = true;
    }
  }

  async fetchNewEmails(): Promise<RawEmail[]> {
    if (!this.loaded) {
      await this.loadMockData();
    }
    const newEmails = this.emails.slice(this.lastIndex);
    this.lastIndex = this.emails.length;

    if (newEmails.length > 0) {
      this.logger.log(`📬 Returning ${newEmails.length} new mock email(s)`);
    }

    return newEmails;
  }

  reset() {
    this.lastIndex = 0;
    this.loaded = false;
  }
}
