import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notification } from '../../database/entities/notification.entity';

export interface CreateNotificationDto {
  from: string;
  subject: string;
  priority: string;
  category: string;
  reason: string;
  bodyPreview?: string;
  receivedAt?: Date;
}

@Injectable()
export class NotificationService {
  constructor(
    @InjectRepository(Notification)
    private notificationRepo: Repository<Notification>,
  ) {}

  async create(data: CreateNotificationDto): Promise<Notification> {
    const notification = this.notificationRepo.create({
      ...data,
      isRead: false,
      receivedAt: data.receivedAt || new Date(),
    });
    return this.notificationRepo.save(notification);
  }

  async findAll(limit = 100): Promise<Notification[]> {
    return this.notificationRepo.find({
      order: { receivedAt: 'DESC' },
      take: limit,
    });
  }

  async markAsRead(id: number): Promise<Notification> {
    const notification = await this.notificationRepo.findOne({ where: { id } });
    if (notification) {
      notification.isRead = true;
      return this.notificationRepo.save(notification);
    }
    return null;
  }

  async getStats(): Promise<{
    total: number;
    unread: number;
    byPriority: Record<string, number>;
    byCategory: Record<string, number>;
  }> {
    const all = await this.notificationRepo.find();
    const unread = all.filter((n) => !n.isRead).length;

    const byPriority: Record<string, number> = {};
    const byCategory: Record<string, number> = {};

    for (const n of all) {
      byPriority[n.priority] = (byPriority[n.priority] || 0) + 1;
      byCategory[n.category] = (byCategory[n.category] || 0) + 1;
    }

    return { total: all.length, unread, byPriority, byCategory };
  }

  async deleteAll(): Promise<void> {
    await this.notificationRepo.clear();
  }
}
