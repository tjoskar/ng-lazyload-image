import { EnvironmentProviders, makeEnvironmentProviders, Type } from '@angular/core';
import { LAZYLOAD_IMAGE_HOOKS } from './token';
import { Hooks } from './types';

/**
 * Configure ng-lazyload-image for the whole application.
 *
 * @param hooks A class extending `Hooks` (for example `IntersectionObserverHooks` or `ScrollHooks`).
 *              It is created by the injector, so it can inject services. Defaults to `IntersectionObserverHooks`.
 */
export function provideLazyLoadImage(hooks?: Type<Hooks>): EnvironmentProviders {
  return makeEnvironmentProviders(hooks ? [{ provide: LAZYLOAD_IMAGE_HOOKS, useClass: hooks }] : []);
}
