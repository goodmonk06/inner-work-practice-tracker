/**
 * Domain Event System
 *
 * Provides a simple event bus for domain events that can be subscribed to
 * by other parts of the system or external integrations.
 */

export type DomainEventType =
  | 'practice_session.completed'
  | 'practice_session.created'
  | 'goal.created'
  | 'goal.completed'
  | 'goal.abandoned'
  | 'goal.progress_updated'
  | 'streak.milestone_reached'
  | 'insight.generated'
  | 'reminder.triggered'
  | 'milestone.achieved';

export interface DomainEvent {
  type: DomainEventType;
  timestamp: Date;
  memberId: string;
  data: Record<string, unknown>;
  metadata?: Record<string, unknown>;
}

export type EventHandler = (event: DomainEvent) => Promise<void> | void;

class EventBus {
  private handlers: Map<DomainEventType, EventHandler[]> = new Map();
  private wildcardHandlers: EventHandler[] = [];

  /**
   * Subscribe to a specific event type
   */
  on(eventType: DomainEventType, handler: EventHandler): () => void {
    if (!this.handlers.has(eventType)) {
      this.handlers.set(eventType, []);
    }

    this.handlers.get(eventType)!.push(handler);

    // Return unsubscribe function
    return () => {
      const handlers = this.handlers.get(eventType);
      if (handlers) {
        const index = handlers.indexOf(handler);
        if (index > -1) {
          handlers.splice(index, 1);
        }
      }
    };
  }

  /**
   * Subscribe to all events
   */
  onAny(handler: EventHandler): () => void {
    this.wildcardHandlers.push(handler);

    return () => {
      const index = this.wildcardHandlers.indexOf(handler);
      if (index > -1) {
        this.wildcardHandlers.splice(index, 1);
      }
    };
  }

  /**
   * Emit an event to all subscribers
   */
  async emit(event: DomainEvent): Promise<void> {
    console.log('[EVENT]', event.type, event.memberId);

    // Call type-specific handlers
    const typeHandlers = this.handlers.get(event.type) || [];
    await Promise.all(typeHandlers.map((handler) => handler(event)));

    // Call wildcard handlers
    await Promise.all(this.wildcardHandlers.map((handler) => handler(event)));
  }

  /**
   * Clear all handlers (useful for testing)
   */
  clear(): void {
    this.handlers.clear();
    this.wildcardHandlers = [];
  }
}

// Singleton instance
export const eventBus = new EventBus();

/**
 * Helper function to create and emit events
 */
export async function emitEvent(
  type: DomainEventType,
  memberId: string,
  data: Record<string, unknown>,
  metadata?: Record<string, unknown>
): Promise<void> {
  await eventBus.emit({
    type,
    timestamp: new Date(),
    memberId,
    data,
    metadata,
  });
}

/**
 * Example event handler: Log to console
 */
export function setupConsoleLogger(): void {
  eventBus.onAny((event) => {
    console.log(`[${event.type}]`, {
      memberId: event.memberId,
      timestamp: event.timestamp,
      data: event.data,
    });
  });
}

/**
 * Example event handler: Trigger notifications
 */
export function setupNotificationHandler(): void {
  eventBus.on('goal.completed', async (event) => {
    console.log('Send notification: Goal completed!', event.data);
    // await getNotificationAdapter().send(...)
  });

  eventBus.on('streak.milestone_reached', async (event) => {
    console.log('Send notification: Streak milestone!', event.data);
  });
}

/**
 * Example event handler: Generate insights
 */
export function setupInsightHandler(): void {
  eventBus.on('practice_session.completed', async (event) => {
    // Check if it's time to generate insights (e.g., every 10 sessions)
    console.log('Consider generating insights after session', event.data);
  });
}
