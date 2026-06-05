export interface RawEmail {
  messageId: string;
  from: string;
  subject: string;
  body: string;
  receivedAt: Date;
}
