import { RawEmail } from '../../common/interfaces/email.interface';
import { EmailClassification } from '../../common/interfaces/classification.interface';

export abstract class AiService {
  abstract classify(email: RawEmail): Promise<EmailClassification>;
}
