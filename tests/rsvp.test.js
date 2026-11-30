import assert from 'node:assert/strict';
import test from 'node:test';
import { NO, YES, submitRsvp, toSubmission, validateRsvp } from '../src/rsvp.js';

const valid = { name: ' Alex ', attending: YES, guests: '2', guestNames: ' Sam, Jo ' };

test('validates required fields and whole guest counts', () => {
  assert.equal(validateRsvp(valid), null);
  assert.equal(validateRsvp({ ...valid, name: ' ' }).field, 'name');
  assert.equal(validateRsvp({ ...valid, attending: '' }).field, 'attending');
  for (const guests of ['-1', '11', '1.5', 'abc']) {
    assert.equal(validateRsvp({ ...valid, guests }).field, 'guests');
  }
  assert.equal(validateRsvp({ ...valid, guestNames: ' ' }).field, 'guestNames');
});

test('declining clears additional guests, and zero guests clears stale names', () => {
  assert.deepEqual(toSubmission({ ...valid, attending: NO }), {
    name: 'Alex', attending: NO, guests: '0', guestNames: '',
  });
  assert.equal(toSubmission({ ...valid, guests: '0' }).guestNames, '');
});

test('sends a simple form POST and waits for the sheet confirmation', async () => {
  await submitRsvp(valid, 'https://example.test/exec', async (url, options) => {
    assert.equal(url, 'https://example.test/exec');
    assert.equal(options.method, 'POST');
    assert.equal(options.mode, undefined);
    assert.equal(options.headers, undefined);
    assert.equal(options.body.get('name'), 'Alex');
    assert.equal(options.body.get('guests'), '2');
    return { ok: true, json: async () => ({ ok: true }) };
  });
});

test('missing configuration, server errors, unreadable replies and rejected saves never count as success', async () => {
  await assert.rejects(submitRsvp(valid, ''), /not configured/);
  for (const response of [
    { ok: false },
    { ok: true, json: async () => ({ ok: false, error: 'Sheet unavailable' }) },
    { ok: true, json: async () => ({}) },
    { ok: true, json: async () => { throw new SyntaxError('HTML instead of JSON'); } },
  ]) {
    await assert.rejects(submitRsvp(valid, 'https://example.test/exec', async () => response));
  }
  await assert.rejects(submitRsvp(valid, 'https://example.test/exec', async () => { throw new TypeError('Network error'); }));
});
