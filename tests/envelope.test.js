import assert from 'node:assert/strict';
import { after, afterEach, before, beforeEach, test } from 'node:test';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';
import { act, createElement, StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

let vite;
let App;
let dom;
let root;
let timers;
let reducedMotion;

before(async () => {
  // Compile the real JSX and asset imports without opening a network listener.
  vite = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, logLevel: 'error' });
  App = (await vite.ssrLoadModule('/src/App.jsx')).default;
});

beforeEach(() => {
  dom = new JSDOM('<!doctype html><body style="overflow: scroll"><div id="root"></div></body>', { url: 'http://localhost/' });
  globalThis.window = dom.window;
  globalThis.document = dom.window.document;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  reducedMotion = false;
  window.matchMedia = () => ({ matches: reducedMotion });
  timers = new Map();
  let timerId = 0;
  window.setTimeout = (callback, delay) => {
    timers.set(++timerId, { callback, delay });
    return timerId;
  };
  window.clearTimeout = (id) => timers.delete(id);
  root = createRoot(document.getElementById('root'));
});

afterEach(async () => {
  await act(() => root.unmount());
  dom.window.close();
  delete globalThis.window;
  delete globalThis.document;
  delete globalThis.IS_REACT_ACT_ENVIRONMENT;
});

after(async () => { await vite?.close(); });

async function render() {
  await act(() => root.render(createElement(StrictMode, null, createElement(App))));
}

async function clickOpen() {
  await act(() => document.querySelector('.envelope-trigger').click());
}

test('opening blocks the underlying form, runs once, then restores scrolling and focuses the invitation', async () => {
  await render();
  const main = document.querySelector('main');
  const trigger = document.querySelector('.envelope-trigger');
  assert.equal(trigger.tagName, 'BUTTON');
  assert.equal(main.hasAttribute('inert'), true);
  assert.equal(main.getAttribute('aria-hidden'), 'true');
  assert.equal(document.body.style.overflow, 'hidden');
  await clickOpen();
  await clickOpen();
  assert.equal(trigger.disabled, true);
  assert.equal(document.querySelector('.envelope-intro').classList.contains('is-opening'), true);
  assert.equal(timers.size, 1);
  const timer = [...timers.values()][0];
  assert.equal(timer.delay, 2800);
  await act(() => timer.callback());
  assert.equal(document.querySelector('.envelope-intro'), null);
  assert.equal(main.hasAttribute('inert'), false);
  assert.equal(main.getAttribute('aria-hidden'), 'false');
  assert.equal(document.body.style.overflow, 'scroll');
  assert.equal(document.activeElement.id, 'invitation-title');
});

test('reduced motion uses the short transition instead of waiting for the 3D sequence', async () => {
  reducedMotion = true;
  await render();
  await clickOpen();
  const timer = [...timers.values()][0];
  assert.equal(timer.delay, 180);
  await act(() => timer.callback());
  assert.equal(document.querySelector('.envelope-intro'), null);
  assert.equal(document.activeElement.id, 'invitation-title');
});

test('unmounting during opening clears the timer and restores previous scrolling', async () => {
  await render();
  await clickOpen();
  assert.equal(timers.size, 1);
  await act(() => root.unmount());
  assert.equal(timers.size, 0);
  assert.equal(document.body.style.overflow, 'scroll');
});
