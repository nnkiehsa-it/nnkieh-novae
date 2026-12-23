import { timingSafeEqual } from "node:crypto";

/** Compares a signature without revealing, by how long it takes, where it first differs. */
export function constantTimeEqual(left: string, right: string) {
  const leftBytes = Buffer.from(left);
  const rightBytes = Buffer.from(right);
  return leftBytes.length === rightBytes.length && timingSafeEqual(leftBytes, rightBytes);
}
