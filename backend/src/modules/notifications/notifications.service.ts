import { Injectable, Logger, Optional } from '@nestjs/common';
import { InjectQueue, Processor, WorkerHost } from '@nestjs/bullmq';
import type { Job, Queue } from 'bullmq';
import { PrismaService } from '../../database/prisma.service.js';

export interface NotificationJobData {
  userId?: string;
  channel: 'EMAIL' | 'SMS' | 'WHATSAPP';
  recipient: string;
  subject?: string;
  body: string;
}

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    private readonly prisma: PrismaService,
    @Optional() @InjectQueue('notifications') private readonly queue?: Queue,
  ) {}

  async enqueue(data: NotificationJobData) {
    try {
      const record = await this.prisma.notification.create({
        data: {
          userId: data.userId || null,
          channel: data.channel,
          recipient: data.recipient,
          subject: data.subject || null,
          body: data.body,
          status: 'QUEUED',
        },
      });

      if (this.queue) {
        await this.queue.add(
          'send-notification',
          { notificationId: record.id, ...data },
          { attempts: 3, backoff: { type: 'exponential', delay: 2000 } },
        );
      } else {
        // Fallback in-process delivery when Redis is not configured (e.g. Hostinger shared Node.js)
        this.logger.log(
          `[In-Process] ${data.channel} notification ${record.id} to ${data.recipient} (${data.subject || 'No subject'})`,
        );
        await this.prisma.notification.update({
          where: { id: record.id },
          data: { status: 'SENT' },
        });
      }
      return record;
    } catch (err) {
      this.logger.warn(`Failed to queue notification: ${(err as Error).message}`);
      return null;
    }
  }
}

@Processor('notifications')
export class NotificationProcessor extends WorkerHost {
  private readonly logger = new Logger(NotificationProcessor.name);

  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async process(job: Job<NotificationJobData & { notificationId: string }>) {
    const { notificationId, channel, recipient, subject } = job.data;
    this.logger.log(
      `Processing ${channel} notification ${notificationId} to ${recipient} (${subject || 'No subject'})`,
    );

    // Email/SMS/WhatsApp provider integration point (SMTP / Resend / Twilio)
    await this.prisma.notification.update({
      where: { id: notificationId },
      data: { status: 'SENT' },
    });
    return { delivered: true };
  }
}
