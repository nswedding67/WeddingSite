import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';
import { NO, YES } from '../src/rsvp.js';

const source = readFileSync(new URL('../wedding-site (1)/apps-script/Code.gs', import.meta.url), 'utf8');

function receiver({ failWrite = false, failLock = false } = {}) {
  const rows = [];
  let released = false;
  let flushed = false;
  const sheet = {
    getLastRow: () => 1,
    appendRow: (row) => {
      if (failWrite) throw new Error('Write failed');
      rows.push(row);
    },
  };
  const context = vm.createContext({
    console: { error() {} },
    LockService: { getScriptLock: () => ({
      waitLock: () => { if (failLock) throw new Error('Busy'); },
      releaseLock: () => { released = true; },
    }) },
    SpreadsheetApp: {
      getActiveSpreadsheet: () => ({ getSheetByName: () => sheet }),
      flush: () => { flushed = true; },
    },
    ContentService: {
      MimeType: { JSON: 'application/json' },
      createTextOutput: (text) => ({ setMimeType: () => JSON.parse(text) }),
    },
  });
  vm.runInContext(source, context);
  return { post: (parameter) => context.doPost({ parameter }), rows, released: () => released, flushed: () => flushed };
}

test('receiver appends a row, protects formula-like text, and confirms the flushed write', () => {
  const app = receiver();
  assert.deepEqual(app.post({ name: '=Alex', attending: YES, guests: '1', guestNames: '+Sam' }), { ok: true });
  assert.deepEqual(Array.from(app.rows[0].slice(0, 4)), ["'=Alex", YES, 1, "'+Sam"]);
  assert.equal(app.rows[0][4].constructor.name, 'Date');
  assert.equal(app.flushed(), true);
  assert.equal(app.released(), true);
});

test('receiver records declines without additional guests', () => {
  const app = receiver();
  assert.equal(app.post({ name: 'Alex', attending: NO, guests: '9', guestNames: 'Ignored' }).ok, true);
  assert.deepEqual(Array.from(app.rows[0].slice(0, 4)), ['Alex', NO, 0, '']);
});

test('receiver rejects invalid data without appending a row', () => {
  const valid = { name: 'Alex', attending: YES, guests: '0' };
  for (const change of [{ name: '' }, { name: 'x'.repeat(121) }, { attending: 'maybe' }, { guests: '-1' }, { guests: '11' }, { guests: '1.5' }, { guests: 'abc' }, { guests: '1', guestNames: '' }]) {
    const app = receiver();
    assert.equal(app.post({ ...valid, ...change }).ok, false);
    assert.equal(app.rows.length, 0);
    assert.equal(app.released(), true);
  }
});

test('write and lock failures return JSON errors rather than a success', () => {
  for (const options of [{ failWrite: true }, { failLock: true }]) {
    const app = receiver(options);
    assert.equal(app.post({ name: 'Alex', attending: YES, guests: '0' }).ok, false);
    assert.equal(app.rows.length, 0);
    assert.equal(app.released(), !options.failLock);
  }
});
