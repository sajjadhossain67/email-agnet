import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

@Entity('notifications')
export class Notification {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  from: string;

  @Column()
  subject: string;

  @Column({ default: 'MEDIUM' })
  priority: string;

  @Column({ default: 'OTHER' })
  category: string;

  @Column('text')
  reason: string;

  @Column({ nullable: true, type: 'text' })
  bodyPreview: string;

  @Column({ nullable: true })
  isRead: boolean;

  @CreateDateColumn()
  receivedAt: Date;
}
