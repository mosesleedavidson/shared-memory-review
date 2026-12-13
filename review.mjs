// Simulation. The trusted brief is a fixture independent of the proposed evidence.
export const brief = Object.freeze({ activityRows: 250, deposits: 10 });

export function openQueue(snapshot = '[]') {
  const history = [];
  const pending = new Map();
  const used = new Set();
  let revision = 3;
  let scope = 'Check activity rows and deposits against the monthly limits.';

  function propose({ id, author, base, activityRows, deposits }) {
    if (!id || !author || used.has(id)) throw new Error('Missing or duplicate proposal identity');
    if (![base, activityRows, deposits].every(Number.isSafeInteger)) {
      throw new Error('Expected a revision and two integer limits');
    }
    const proposal = { id, author, base, activityRows, deposits };
    used.add(id);
    pending.set(id, proposal);
    history.push({ action: 'propose', ...proposal });
  }

  function review({ id, reviewer, approve }) {
    const item = pending.get(id);
    if (!item) throw new Error('No pending proposal with that ID');
    if (!reviewer || reviewer === item.author) throw new Error('A separate reviewer is required');
    if (typeof approve !== 'boolean') throw new Error('An explicit decision is required');

    // Check the revision at decision time. An earlier review may have changed it.
    let result;
    if (item.base !== revision) {
      result = 'stale';
    } else if (item.activityRows !== brief.activityRows || item.deposits !== brief.deposits) {
      result = 'evidence mismatch';
    } else if (!approve) {
      result = 'declined';
    } else {
      // Generate the clarification from verified fields only.
      scope = `Monthly limits: ${item.activityRows} activity rows and ${item.deposits} deposits.`;
      revision += 1;
      result = 'approved';
    }
    pending.delete(id);
    history.push({ action: 'review', id, reviewer, approve });
    return result;
  }

  // Replay the saved commands through the same checks as a live session.
  for (const event of JSON.parse(snapshot)) {
    if (event.action === 'propose') propose(event);
    else if (event.action === 'review') review(event);
    else throw new Error('Unknown queue action');
  }

  return {
    propose, review,
    read: () => ({ revision, scope, pending: [...pending.keys()] }),
    save: () => JSON.stringify(history),
  };
}
