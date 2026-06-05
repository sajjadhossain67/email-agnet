import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: ['log', 'error', 'warn', 'debug'],
  });

  app.enableCors();

  const port = process.env.PORT || 3000;
  await app.listen(port);

  const logger = new Logger('Bootstrap');
  logger.log(`🚀 Email AI Agent running at http://localhost:${port}`);
  logger.log(`📊 Dashboard: http://localhost:${port}`);
  logger.log(`🔌 API:       http://localhost:${port}/api/dashboard/notifications`);
  logger.log(`📧 Source:    ${process.env.EMAIL_SOURCE_TYPE || 'mock'}`);
  logger.log(`🤖 AI:        ${process.env.AI_PROVIDER || 'rule-based'}`);
}

bootstrap();
