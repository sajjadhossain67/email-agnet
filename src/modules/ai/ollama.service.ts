import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { AiService } from './ai.service';
import { RawEmail } from '../../common/interfaces/email.interface';
import { EmailClassification } from '../../common/interfaces/classification.interface';

const PROMPT_TEMPLATE = (email: RawEmail) => `You are an expert email classifier for a business operations dashboard.
Analyze the following email and decide if it is IMPORTANT (requires immediate attention).

Important emails: client complaints, payment failures, server outages, security alerts, urgent requests.
Not important: newsletters, automated notifications, marketing, general updates.

From: ${email.from}
Subject: ${email.subject}
Body: ${email.body.substring(0, 1500)}

Respond with ONLY valid JSON:
{
  "important": boolean,
  "priority": "HIGH" | "MEDIUM" | "LOW",
  "category": "PAYMENT_ISSUE" | "SERVER_DOWN" | "CLIENT_COMPLAINT" | "SECURITY_ALERT" | "URGENT_REQUEST" | "MEETING_REQUEST" | "MARKETING" | "AUTOMATED" | "OTHER",
  "reason": "one concise sentence"
}`;

@Injectable()
export class OllamaService extends AiService {
  private readonly logger = new Logger(OllamaService.name);
  private ollamaUrl: string;
  private model: string;

  constructor(private config: ConfigService) {
    super();
    this.ollamaUrl = this.config.get('ai.ollama.url') || 'http://localhost:11434';
    this.model = this.config.get('ai.ollama.model') || 'llama3.2';
  }

  async classify(email: RawEmail): Promise<EmailClassification> {
    const response = await axios.post(
      `${this.ollamaUrl}/api/generate`,
      {
        model: this.model,
        prompt: PROMPT_TEMPLATE(email),
        format: 'json',
        stream: false,
        options: { temperature: 0 },
      },
      { timeout: 60000 },
    );

    const raw = response.data.response;
    this.logger.debug(`Ollama response for "${email.subject}": ${raw}`);

    // Extract JSON from response (Ollama sometimes adds extra text)
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('No JSON found in Ollama response');

    return JSON.parse(jsonMatch[0]) as EmailClassification;
  }
}
