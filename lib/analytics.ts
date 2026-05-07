import { v4 as uuidv4 } from 'uuid';
import db from './db';

export function logEvent(eventType: string, metadata?: any) {
  try {
    const id = uuidv4();
    db.prepare('INSERT INTO analytics_events (id, event_type, metadata) VALUES (?, ?, ?)')
      .run(id, eventType, metadata ? JSON.stringify(metadata) : null);
  } catch (error) {
    console.error('Failed to log analytics event:', error);
  }
}
