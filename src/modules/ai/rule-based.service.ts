import { Injectable, Logger } from '@nestjs/common';
import { AiService } from './ai.service';
import { RawEmail } from '../../common/interfaces/email.interface';
import { EmailClassification } from '../../common/interfaces/classification.interface';

@Injectable()
export class RuleBasedService extends AiService {
  private readonly logger = new Logger(RuleBasedService.name);

  private readonly rules: Array<{
    pattern: RegExp;
    category: string;
    priority: 'HIGH' | 'MEDIUM' | 'LOW';
    important: boolean;
  }> = [
    {
      pattern: /payment fail|billing issue|invoice overdue|charge declined|subscription cancel/i,
      category: 'PAYMENT_ISSUE',
      priority: 'HIGH',
      important: true,
    },
    {
      pattern: /server down|outage|error 500|critical|production down|system failure|incident/i,
      category: 'SERVER_DOWN',
      priority: 'HIGH',
      important: true,
    },
    {
      pattern: /complaint|not happy|terrible support|very disappointed|poor service|refund request/i,
      category: 'CLIENT_COMPLAINT',
      priority: 'HIGH',
      important: true,
    },
    {
      pattern: /urgent|asap|immediate attention|deadline|as soon as possible/i,
      category: 'URGENT_REQUEST',
      priority: 'HIGH',
      important: true,
    },
    {
      pattern: /security breach|data leak|unauthorized access|hack|vulnerability/i,
      category: 'SECURITY_ALERT',
      priority: 'HIGH',
      important: true,
    },
    {
      pattern: /meeting request|schedule|appointment|call tomorrow/i,
      category: 'MEETING_REQUEST',
      priority: 'MEDIUM',
      important: true,
    },
    {
      pattern: /newsletter|unsubscribe|weekly digest|marketing|promo|sale|discount|offer/i,
      category: 'MARKETING',
      priority: 'LOW',
      important: false,
    },
    {
      pattern: /no-reply|noreply|do.not.reply|notification@|alerts@/i,
      category: 'AUTOMATED',
      priority: 'LOW',
      important: false,
    },
  ];

  async classify(email: RawEmail): Promise<EmailClassification> {
    const text = `${email.subject} ${email.body}`.toLowerCase();

    for (const rule of this.rules) {
      if (rule.pattern.test(text)) {
        const result: EmailClassification = {
          important: rule.important,
          priority: rule.priority,
          category: rule.category,
          reason: rule.important
            ? `Flagged as important: matches ${rule.category.toLowerCase().replace(/_/g, ' ')} pattern.`
            : `Low priority: classified as ${rule.category.toLowerCase().replace(/_/g, ' ')}.`,
        };
        this.logger.debug(
          `Rule-based: ${email.subject} → ${rule.category} (${rule.priority})`,
        );
        return result;
      }
    }

    return {
      important: false,
      priority: 'LOW',
      category: 'OTHER',
      reason: 'No critical patterns detected. Email appears routine.',
    };
  }
}
