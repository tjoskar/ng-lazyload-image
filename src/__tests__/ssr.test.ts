import { Component, PLATFORM_ID, REQUEST } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { IntersectionObserverHooks, LazyLoadImageDirective, ScrollHooks } from '../../index';
import { provideLazyLoadImage } from '../provide';

@Component({
  selector: 'app-test',
  imports: [LazyLoadImageDirective],
  template: '<img [lazyLoad]="image" [defaultImage]="placeholder" />',
})
class TestComponent {
  image = 'https://example.com/a.jpg';
  placeholder = 'data:image/gif;base64,placeholder';
}

const requestWith = (userAgent: string) => ({ headers: new Headers({ 'user-agent': userAgent }) });

describe('server side rendering', () => {
  const originalObserver = (globalThis as any).IntersectionObserver;
  let observerCtor: jest.Mock;
  let imageSpy: jest.SpyInstance;

  beforeEach(() => {
    observerCtor = jest.fn(() => {
      throw new Error('IntersectionObserver must not be used on the server');
    });
    (globalThis as any).IntersectionObserver = observerCtor;
    imageSpy = jest.spyOn(globalThis as any, 'Image').mockImplementation(() => {
      throw new Error('Image must not be used on the server');
    });
  });

  afterEach(() => {
    (globalThis as any).IntersectionObserver = originalObserver;
    imageSpy.mockRestore();
  });

  function renderOnServer(userAgent?: string, hooks?: new () => any) {
    TestBed.configureTestingModule({
      providers: [{ provide: PLATFORM_ID, useValue: 'server' }, ...(userAgent ? [{ provide: REQUEST, useValue: requestWith(userAgent) }] : []), provideLazyLoadImage(hooks)],
    });
    const fixture = TestBed.createComponent(TestComponent);
    fixture.detectChanges();
    return (fixture.nativeElement as HTMLElement).querySelector('img')!;
  }

  it('renders the real image for crawlers, using the user agent of the request (#551)', () => {
    const img = renderOnServer('Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)');
    expect(img.getAttribute('src')).toBe('https://example.com/a.jpg');
    expect(observerCtor).not.toHaveBeenCalled();
    expect(imageSpy).not.toHaveBeenCalled();
  });

  it('renders the real image for crawlers with ScrollHooks without touching window (#551)', () => {
    class ServerSafeScrollHooks extends ScrollHooks {
      protected override getWindow = (): any => {
        throw new Error('window must not be used on the server');
      };
    }
    const img = renderOnServer('Googlebot/2.1', ServerSafeScrollHooks);
    expect(img.getAttribute('src')).toBe('https://example.com/a.jpg');
  });
});

describe('hooks on the server', () => {
  const originalObserver = (globalThis as any).IntersectionObserver;
  afterEach(() => {
    (globalThis as any).IntersectionObserver = originalObserver;
  });

  it('IntersectionObserverHooks does not create an observer', () => {
    const observer = jest.fn();
    (globalThis as any).IntersectionObserver = observer;
    const hooks = new IntersectionObserverHooks();
    hooks.setPlatformId('server');
    let emitted: unknown;
    hooks.getObservable({ element: document.createElement('img'), imagePath: 'a.jpg', offset: 0 } as any).subscribe((e) => (emitted = e));
    expect(emitted).toEqual({ isIntersecting: true });
    expect(observer).not.toHaveBeenCalled();
  });

  it('ScrollHooks does not read window', () => {
    const hooks = new ScrollHooks();
    hooks.setPlatformId('server');
    (hooks as any).getWindow = () => {
      throw new Error('window must not be used on the server');
    };
    const attributes = { element: document.createElement('img'), imagePath: 'a.jpg', offset: 0 } as any;
    let emitted: unknown;
    hooks.getObservable(attributes).subscribe((e) => (emitted = e));
    expect(emitted).toBe('load');
    expect(hooks.isVisible('load', attributes)).toBe(true);
  });

  it('isBot prefers the request user agent over navigator', () => {
    const hooks = new IntersectionObserverHooks();
    hooks.navigator = { userAgent: 'Mozilla/5.0 Firefox' } as Navigator;
    expect(hooks.isBot()).toBe(false);
    hooks.setUserAgent('Googlebot/2.1');
    expect(hooks.isBot()).toBe(true);
  });
});
