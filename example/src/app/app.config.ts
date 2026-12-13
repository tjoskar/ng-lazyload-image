import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { Attributes, IntersectionObserverHooks, provideLazyLoadImage } from 'ng-lazyload-image';
import { AsyncImagesComponent } from './pages/async-images.component';
import { BgImageComponent } from './pages/bg-image.component';
import { BigImagesComponent } from './pages/big-images.component';
import { ChangeImageComponent } from './pages/changing-image.component';
import { CustomObserverComponent } from './pages/custom-observer';
import { DefaultImageComponent } from './pages/default-image.component';
import { FadeInImageComponent } from './pages/fade-in-image.component';
import { OffsetComponent } from './pages/offset.component';
import { OnStateChangeComponent } from './pages/on-state-change.component';
import { PixelatedImageComponent } from './pages/pixelated-image.component';
import { ResponsiveImageComponent } from './pages/responsive-image.component';
import { ScrollContainerComponent } from './pages/scroll-container.component';

/**
 * Just a silly example to demonstrate hooks
 */
export class LazyLoadImageHooks extends IntersectionObserverHooks {
  override onAttributeChange(newAttributes: Attributes) {
    console.log(`New attributes: ${newAttributes}`);
  }
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter([
      { path: '', redirectTo: '/fade-in-image', pathMatch: 'full' },
      { path: 'change-image', component: ChangeImageComponent },
      { path: 'fade-in-image', component: FadeInImageComponent },
      { path: 'bg-image', component: BgImageComponent },
      { path: 'default-image', component: DefaultImageComponent },
      { path: 'pixelated-image', component: PixelatedImageComponent },
      { path: 'scroll-container', component: ScrollContainerComponent },
      { path: 'on-load', component: OnStateChangeComponent },
      { path: 'responsive-image', component: ResponsiveImageComponent },
      { path: 'big-images', component: BigImagesComponent },
      { path: 'async-images', component: AsyncImagesComponent },
      { path: 'custom-observer', component: CustomObserverComponent },
      { path: 'offset', component: OffsetComponent },
    ]),
    provideLazyLoadImage(LazyLoadImageHooks),
  ],
};
