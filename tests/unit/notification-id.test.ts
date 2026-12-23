import { expect, it } from 'vitest';
import { deterministicNotificationId } from '../../cloudflare/src/backend/jobs/notification-content.ts';

// Rows already delivered carry these ids, so a retry must arrive at the same one.
it('derives the version 5 UUID other implementations derive', () => {
  expect(deterministicNotificationId('event-1', 'broadcast')).toBe('61bc0efb-9085-5a4c-8ac1-4b90efbd3980');
});
