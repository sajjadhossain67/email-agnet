export default () => ({
  email: {
    sourceType: process.env.EMAIL_SOURCE_TYPE || 'mock',
    imap: {
      host: process.env.IMAP_HOST || 'imap.gmail.com',
      port: parseInt(process.env.IMAP_PORT || '993', 10),
      user: process.env.IMAP_USER || '',
      password: process.env.IMAP_PASSWORD || '',
      tls: process.env.IMAP_TLS !== 'false',
    },
  },
  ai: {
    provider: process.env.AI_PROVIDER || 'rule-based',
    openai: {
      apiKey: process.env.OPENAI_API_KEY || '',
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
    },
    ollama: {
      url: process.env.OLLAMA_URL || 'http://localhost:11434',
      model: process.env.OLLAMA_MODEL || 'llama3.2',
    },
  },
  polling: {
    cron: process.env.POLL_INTERVAL_CRON || '*/2 * * * *',
  },
  db: {
    path: process.env.DB_PATH || './data/email-agent.sqlite',
  },
  dashboardRefreshMs: parseInt(process.env.DASHBOARD_REFRESH_MS || '5000', 10),
  port: parseInt(process.env.PORT || '3000', 10),
});
