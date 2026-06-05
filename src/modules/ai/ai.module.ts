import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AiService } from './ai.service';
import { OpenAiService } from './openai.service';
import { OllamaService } from './ollama.service';
import { RuleBasedService } from './rule-based.service';

@Module({
  providers: [
    {
      provide: AiService,
      useFactory: (config: ConfigService) => {
        const provider = config.get<string>('ai.provider') || 'rule-based';
        switch (provider) {
          case 'openai':
            return new OpenAiService(config);
          case 'ollama':
            return new OllamaService(config);
          default:
            return new RuleBasedService();
        }
      },
      inject: [ConfigService],
    },
  ],
  exports: [AiService],
})
export class AiModule {}
