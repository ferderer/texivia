import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { Router } from '../src/index';

/** The event for the current URL must reach a listener added in the same tick as start(). */
describe('Router start()', () => {
  let router: Router<string>;
  let views: Array<string | undefined>;
  const listener = (e: Event) => views.push((e as CustomEvent).detail.view);
  const listen = () => document.addEventListener('texivia', listener);
  const tick = () => new Promise((resolve) => setTimeout(resolve, 0));
  const routes = [
    { path: '/recipes', view: 'Recipes' },
    { path: '/other', view: 'Other' },
    { path: '/blocked', view: 'Blocked', handler: () => false },
    { path: '*', view: 'NotFound' },
  ];

  beforeEach(() => {
    window.history.replaceState({}, '', '/recipes');
    views = [];
    router = new Router<string>(routes);
  });

  afterEach(() => {
    router.stop();
    document.removeEventListener('texivia', listener);
  });

  it('reaches a listener added after start()', async () => {
    router.start();
    listen();
    await tick();
    expect(views).toEqual(['Recipes']);
  });

  it('reaches a listener added before start() exactly once', async () => {
    listen();
    router.start();
    await tick();
    expect(views).toEqual(['Recipes']);
  });

  it('has dispatched when the returned promise resolves', async () => {
    listen();
    await router.start();
    expect(views).toEqual(['Recipes']);
  });

  it('does not overwrite a navigate() made right after start()', async () => {
    listen();
    router.start();
    router.navigate('/other');
    await tick();
    expect(views).toEqual(['Other']);
    expect(window.location.pathname).toBe('/other');
  });

  it('still renders the current URL when that navigate() is cancelled', async () => {
    listen();
    router.start();
    router.navigate('/blocked');
    await tick();
    expect(views).toEqual(['Recipes']);
  });

  it('dispatches nothing when stop() follows immediately', async () => {
    listen();
    router.start();
    router.stop();
    await tick();
    expect(views).toEqual([]);
  });

  it('dispatches once after start(), stop(), start()', async () => {
    listen();
    router.start();
    router.stop();
    router.start();
    await tick();
    expect(views).toEqual(['Recipes']);
  });
});
