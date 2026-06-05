import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as Imap from 'node-imap';
import { simpleParser } from 'mailparser';
import { RawEmail } from '../../common/interfaces/email.interface';

@Injectable()
export class ImapService {
  private readonly logger = new Logger(ImapService.name);

  constructor(private config: ConfigService) {}

  async fetchUnseenEmails(): Promise<RawEmail[]> {
    const imapConfig = this.config.get('email.imap');

    return new Promise((resolve, reject) => {
      const imap = new (Imap as any)({
        user: imapConfig.user,
        password: imapConfig.password,
        host: imapConfig.host,
        port: imapConfig.port,
        tls: imapConfig.tls,
        tlsOptions: { rejectUnauthorized: false },
      });

      imap.once('ready', () => {
        imap.openBox('INBOX', false, (err: Error) => {
          if (err) {
            imap.end();
            return reject(err);
          }

          imap.search(['UNSEEN'], (searchErr: Error, results: number[]) => {
            if (searchErr) {
              imap.end();
              return reject(searchErr);
            }

            if (!results || results.length === 0) {
              imap.end();
              return resolve([]);
            }

            const fetch = imap.fetch(results, { bodies: '' });
            const emails: RawEmail[] = [];
            const parsePromises: Promise<void>[] = [];

            fetch.on('message', (msg: any) => {
              const parsePromise = new Promise<void>((res) => {
                msg.once('body', (stream: any) => {
                  simpleParser(stream, (parseError: Error, parsed: any) => {
                    if (!parseError) {
                      emails.push({
                        messageId: parsed.messageId || `imap-${Date.now()}-${Math.random()}`,
                        from: parsed.from?.text || 'Unknown',
                        subject: parsed.subject || '(no subject)',
                        body: parsed.text || parsed.html || '',
                        receivedAt: parsed.date || new Date(),
                      });
                    }
                    res();
                  });
                });
              });
              parsePromises.push(parsePromise);
            });

            fetch.once('error', (fetchErr: Error) => {
              imap.end();
              reject(fetchErr);
            });

            fetch.once('end', async () => {
              await Promise.all(parsePromises);
              imap.end();
              resolve(emails);
            });
          });
        });
      });

      imap.once('error', (err: Error) => {
        this.logger.error(`IMAP connection error: ${err.message}`);
        reject(err);
      });

      imap.connect();
    });
  }
}
