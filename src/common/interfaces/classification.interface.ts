export interface EmailClassification {
  important: boolean;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  category: string;
  reason: string;
}
