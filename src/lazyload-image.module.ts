import { NgModule } from '@angular/core';
import { LazyLoadImageDirective } from './lazyload-image.directive';

/**
 * Kept for backwards compatibility. The directive is standalone, so you can import
 * `LazyLoadImageDirective` directly.
 */
@NgModule({
  imports: [LazyLoadImageDirective],
  exports: [LazyLoadImageDirective],
})
export class LazyLoadImageModule {}
