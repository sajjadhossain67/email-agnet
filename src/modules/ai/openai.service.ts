import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';
import { AiService } from './ai.service';
import { RawEmail } from '../../common/interfaces/email.interface';
import { EmailClassification } from '../../common/interfaces/classification.interface';

const SYSTEM_PROMPT = `You are an expert email classifier for a business operations dashboard.
Your job is to decide if an email requires immediate attention.

IMPORTANT emails (set important: true) include:
- Client complaints or negative feedback
- Payment failures, billing issues, invoice problems
- Server outages, production incidents, security alerts
- Urgent customer requests requiring same-day response
- Legal notices, compliance issues

NOT IMPORTANT emails (set important: false) include:
- Newsletters, marketing emails, promotions
- Automated notifications (build success, deployments)
- Social media alerts, subscription confirmations
- General updates with no action required

Respond ONLY with valid JSON using exactly these fields:
{
  "important": boolean,
  "priority": "HIGH" | "MEDIUM" | "LOW",
  "category": string (e.g. "PAYMENT_ISSUE", "SERVER_DOWN", "CLIENT_COMPLAINT", "SECURITY_ALERT", "URGENT_REQUEST", "MEETING_REQUEST", "MARKETING", "AUTOMATED", "OTHER"),
  "reason": string (one concise sentence explaining the decision)
}`;

@Injectable()
export class OpenAiService extends AiService {
  private readonly logger = new Logger(OpenAiService.name);
  private openai: OpenAI;
  private model: string;

  constructor(private config: ConfigService) {
    super();
    this.openai = new OpenAI({ apiKey: this.config.get('ai.openai.apiKey') });
    this.model = this.config.get('ai.openai.model') || 'gpt-4o-mini';
  }

  async classify(email: RawEmail): Promise<EmailClassification> {
    const userMessage = `From: ${email.from}
Subject: ${email.subject}
Body:
${email.body.substring(0, 2000)}`;

    const response = await this.openai.chat.completions.create({
      model: this.model,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: userMessage },
      ],
      response_format: { type: 'json_object' },
      temperature: 0,
      max_tokens: 256,
    });

    const content = response.choices[0].message.content;
    this.logger.debug(`OpenAI response for "${email.subject}": ${content}`);
    return JSON.parse(content) as EmailClassification;
  }
}
