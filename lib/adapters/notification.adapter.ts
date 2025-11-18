/**
 * Notification Adapter Interface
 *
 * Allows pluggable notification implementations (email, SMS, push, webhook)
 * for reminders, achievements, and insights.
 */

export interface NotificationPayload {
  recipientId: string;
  title: string;
  message: string;
  type: 'reminder' | 'achievement' | 'insight' | 'goal_progress' | 'streak_alert';
  priority?: 'low' | 'medium' | 'high';
  metadata?: Record<string, unknown>;
  scheduledFor?: Date;
}

export interface NotificationResult {
  success: boolean;
  messageId?: string;
  error?: string;
  deliveredAt?: Date;
}

export interface INotificationAdapter {
  /**
   * Send a notification to a user
   */
  send(payload: NotificationPayload): Promise<NotificationResult>;

  /**
   * Schedule a notification for future delivery
   */
  schedule(payload: NotificationPayload): Promise<NotificationResult>;

  /**
   * Cancel a scheduled notification
   */
  cancel(messageId: string): Promise<boolean>;

  /**
   * Get delivery status of a notification
   */
  getStatus(messageId: string): Promise<'pending' | 'delivered' | 'failed' | 'cancelled'>;
}

/**
 * Console Logger Implementation (for development/testing)
 */
export class ConsoleNotificationAdapter implements INotificationAdapter {
  async send(payload: NotificationPayload): Promise<NotificationResult> {
    console.log('[NOTIFICATION]', {
      to: payload.recipientId,
      title: payload.title,
      message: payload.message,
      type: payload.type,
      priority: payload.priority,
    });

    return {
      success: true,
      messageId: `console_${Date.now()}`,
      deliveredAt: new Date(),
    };
  }

  async schedule(payload: NotificationPayload): Promise<NotificationResult> {
    console.log('[SCHEDULED NOTIFICATION]', {
      to: payload.recipientId,
      title: payload.title,
      scheduledFor: payload.scheduledFor,
    });

    return {
      success: true,
      messageId: `console_scheduled_${Date.now()}`,
    };
  }

  async cancel(messageId: string): Promise<boolean> {
    console.log('[CANCEL NOTIFICATION]', messageId);
    return true;
  }

  async getStatus(messageId: string): Promise<'pending' | 'delivered' | 'failed' | 'cancelled'> {
    return 'delivered';
  }
}

/**
 * No-op Implementation (for disabling notifications)
 */
export class NoOpNotificationAdapter implements INotificationAdapter {
  async send(): Promise<NotificationResult> {
    return { success: true, messageId: 'noop' };
  }

  async schedule(): Promise<NotificationResult> {
    return { success: true, messageId: 'noop' };
  }

  async cancel(): Promise<boolean> {
    return true;
  }

  async getStatus(): Promise<'pending' | 'delivered' | 'failed' | 'cancelled'> {
    return 'delivered';
  }
}

/**
 * Webhook Implementation
 */
export class WebhookNotificationAdapter implements INotificationAdapter {
  constructor(private webhookUrl: string) {}

  async send(payload: NotificationPayload): Promise<NotificationResult> {
    try {
      const response = await fetch(this.webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        return {
          success: false,
          error: `Webhook returned ${response.status}`,
        };
      }

      return {
        success: true,
        messageId: `webhook_${Date.now()}`,
        deliveredAt: new Date(),
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  async schedule(payload: NotificationPayload): Promise<NotificationResult> {
    // For webhooks, we'd typically use a job queue
    // For now, just store it in metadata
    return this.send({ ...payload, metadata: { ...payload.metadata, scheduled: true } });
  }

  async cancel(): Promise<boolean> {
    return false; // Webhook doesn't support cancellation
  }

  async getStatus(): Promise<'pending' | 'delivered' | 'failed' | 'cancelled'> {
    return 'delivered';
  }
}

// Singleton instance
let notificationAdapter: INotificationAdapter = new ConsoleNotificationAdapter();

export function setNotificationAdapter(adapter: INotificationAdapter) {
  notificationAdapter = adapter;
}

export function getNotificationAdapter(): INotificationAdapter {
  return notificationAdapter;
}
