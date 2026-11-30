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
let targetBounds;
let scrollPosition;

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
  Object.defineProperty(window, 'innerHeight', { value: 900, configurable: true });
  scrollPosition = 0;
  Object.defineProperty(window, 'scrollY', { get: () => scrollPosition });
  window.scrollTo = ({ top }) => { scrollPosition = top; };
  targetBounds = { left: 800, top: 60, width: 400, height: 600 };
  window.HTMLElement.prototype.getBoundingClientRect = function () {
    const bounds = this.matches('.envelope-letter img')
      ? { left: 180, top: 80, width: 240, height: 360 }
      : this.matches('.invitation-card')
        ? { ...targetBounds, top: targetBounds.top - scrollPosition }
        : { left: 0, top: 0, width: 0, height: 0 };
    return { ...bounds, bottom: bounds.top + bounds.height, right: bounds.left + bounds.width };
  };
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

async function fireNextTimer(delay) {
  const [id, timer] = timers.entries().next().value;
  assert.equal(timer.delay, delay);
  timers.delete(id);
  await act(() => timer.callback());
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
  await fireNextTimer(2500);
  const card = document.querySelector('.invitation-card-flight');
  assert.ok(card);
  assert.equal(card.style.getPropertyValue('--card-start-x'), '180px');
  assert.equal(card.style.getPropertyValue('--card-start-scale-x'), '0.6');
  assert.equal(card.style.getPropertyValue('--card-end-x'), '800px');
  assert.equal(card.style.getPropertyValue('--card-end-y'), '60px');
  assert.equal(main.hasAttribute('inert'), true);
  assert.equal(scrollPosition, 0);
  assert.equal(timers.size, 1);
  await fireNextTimer(1000);
  assert.equal(document.querySelector('.invitation-card-flight'), null);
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
  await fireNextTimer(180);
  assert.equal(document.querySelector('.invitation-card-flight'), null);
  assert.equal(scrollPosition, 0);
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

test('an offscreen mobile card is brought into view before the moving card lands', async () => {
  targetBounds = { left: 36, top: 1150, width: 320, height: 480 };
  await render();
  await clickOpen();
  await fireNextTimer(2500);
  assert.equal(scrollPosition, 940);
  const card = document.querySelector('.invitation-card-flight');
  assert.equal(card.style.getPropertyValue('--card-end-x'), '36px');
  assert.equal(card.style.getPropertyValue('--card-end-y'), '210px');
  await fireNextTimer(1000);
  assert.equal(scrollPosition, 940);
  assert.equal(document.activeElement.id, 'invitation-title');
});

test('resizing mid-flight reveals the responsive card and cleans up the transfer', async () => {
  await render();
  await clickOpen();
  await fireNextTimer(2500);
  await act(() => window.dispatchEvent(new window.Event('resize')));
  assert.equal(document.querySelector('.invitation-card-flight'), null);
  assert.equal(document.querySelector('main').hasAttribute('inert'), false);
  assert.equal(timers.size, 0);
  assert.equal(document.body.style.overflow, 'scroll');
});

test('unmounting mid-flight removes its timer and releases the scroll lock', async () => {
  await render();
  await clickOpen();
  await fireNextTimer(2500);
  await act(() => root.unmount());
  assert.equal(timers.size, 0);
  assert.equal(document.body.style.overflow, 'scroll');
});

test('an unavailable destination falls back to opening without a stranded overlay', async () => {
  targetBounds.width = 0;
  await render();
  await clickOpen();
  await fireNextTimer(2500);
  assert.equal(document.querySelector('.envelope-intro'), null);
  assert.equal(document.querySelector('.invitation-card-flight'), null);
  assert.equal(document.querySelector('main').hasAttribute('inert'), false);
});
