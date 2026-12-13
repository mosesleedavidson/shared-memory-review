import { openQueue, brief } from './review.mjs';

console.log('Simulation | Monthly payout review');
console.log(`Brief | ${brief.activityRows} activity rows, ${brief.deposits} deposits`);
const queue = openQueue();
const base = queue.read().revision;

// Three workers' drafts arrive before the reviewer opens the queue.
for (const [id, activityRows] of [['A', 10], ['B', 250], ['C', 250]]) {
  queue.propose({ id, author: 'writer-' + id, base, activityRows, deposits: 10 });
  console.log(`Draft ${id} | v${base} | ${activityRows} rows, 10 deposits`);
}

for (const id of queue.read().pending) {
  const result = queue.review({ id, reviewer: 'editor', approve: id !== 'A' });
  const label = result === 'evidence mismatch' ? 'rejected (evidence mismatch)' : result;
  console.log(`Review ${id} | ${label} | v${queue.read().revision}`);
}

const nextSession = openQueue(queue.save());
const { revision, scope, pending } = nextSession.read();
console.log(`New session | v${revision} | ${scope} | ${pending.length} pending`);
