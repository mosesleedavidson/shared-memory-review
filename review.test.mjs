import test from 'node:test';
import assert from 'node:assert/strict';
import { openQueue } from './review.mjs';

const draft = { id: 'A', author: 'writer', base: 3, activityRows: 250, deposits: 10 };
const decision = { id: 'A', reviewer: 'editor', approve: true };

test('a proposal cannot silently change approved scope', () => {
  const q = openQueue();
  const before = q.read();
  q.propose(draft);
  assert.deepEqual(q.read(), { ...before, pending: ['A'] });
});

test('even an approval cannot override either source limit', () => {
  for (const wrong of [{ activityRows: 10 }, { deposits: 250 }]) {
    const q = openQueue();
    const before = q.read();
    q.propose({ ...draft, ...wrong });
    assert.equal(q.review(decision), 'evidence mismatch');
    assert.deepEqual(q.read(), before);
  }
});

test('self-review and implicit approval leave the draft pending', () => {
  const q = openQueue();
  q.propose(draft);
  assert.throws(() => q.review({ ...decision, reviewer: 'writer' }), /separate reviewer/);
  assert.throws(() => q.review({ ...decision, approve: undefined }), /explicit decision/);
  assert.deepEqual(q.read().pending, ['A']);
});

test('a reviewer may decline a valid draft', () => {
  const q = openQueue();
  q.propose(draft);
  assert.equal(q.review({ ...decision, approve: false }), 'declined');
  assert.equal(q.read().revision, 3);
});

test('replay recovers the clarification and blocks an outdated draft', () => {
  const q = openQueue();
  q.propose(draft);
  q.propose({ ...draft, id: 'B' });
  assert.equal(q.review(decision), 'approved');
  const reopened = openQueue(q.save());
  assert.deepEqual(reopened.read(), {
    revision: 4, scope: 'Monthly limits: 250 activity rows and 10 deposits.', pending: ['B'],
  });
  assert.equal(reopened.review({ ...decision, id: 'B' }), 'stale');
  assert.deepEqual(openQueue(reopened.save()).read(), { ...reopened.read(), revision: 4, pending: [] });
});

test('duplicate submissions and repeated reviews cannot advance the revision', () => {
  const q = openQueue();
  q.propose(draft);
  assert.throws(() => q.propose(draft), /duplicate/);
  q.review(decision);
  assert.throws(() => q.review(decision), /No pending/);
  assert.throws(() => q.propose(draft), /duplicate/);
  assert.equal(q.read().revision, 4);
});
