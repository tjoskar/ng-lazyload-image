import { InjectionToken } from '@angular/core';
import { IntersectionObserverHooks } from './intersection-observer-hooks/hooks';
import { Hooks } from './types';

/**
 * Provides the hooks used by the directive. Defaults to `IntersectionObserverHooks`,
 * available from the root injector, so a provider in your app config or in any
 * injector above the directive overrides it.
 */
export const LAZYLOAD_IMAGE_HOOKS = new InjectionToken<Hooks>('LazyLoadImageHooks', {
  providedIn: 'root',
  factory: () => new IntersectionObserverHooks(),
});
