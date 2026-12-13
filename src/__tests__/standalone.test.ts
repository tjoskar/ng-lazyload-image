import { Component, Injectable } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { IntersectionObserverHooks, LAZYLOAD_IMAGE_HOOKS, LazyLoadImageDirective, LazyLoadImageModule, provideLazyLoadImage } from '../../index';

const loadImageSpy = jest.fn();

@Injectable()
class CustomHooks extends IntersectionObserverHooks {
  override getObservable() {
    return of({ isIntersecting: true });
  }
  override loadImage(attributes: { imagePath: string }) {
    loadImageSpy(attributes.imagePath);
    return [attributes.imagePath + '?custom'];
  }
}

@Component({
  selector: 'app-via-module',
  imports: [LazyLoadImageModule],
  template: '<img [lazyLoad]="image" />',
})
class ViaModuleComponent {
  image = 'https://example.com/a.jpg';
}

@Component({
  selector: 'app-via-directive',
  imports: [LazyLoadImageDirective],
  template: '<img [lazyLoad]="image" />',
})
class ViaDirectiveComponent {
  image = 'https://example.com/b.jpg';
}

function render<T>(component: new () => T) {
  const fixture = TestBed.createComponent(component);
  fixture.detectChanges();
  return (fixture.nativeElement as HTMLElement).querySelector('img')!;
}

describe('standalone usage', () => {
  beforeEach(() => loadImageSpy.mockClear());

  it('uses IntersectionObserverHooks by default', () => {
    TestBed.configureTestingModule({});
    expect(TestBed.inject(LAZYLOAD_IMAGE_HOOKS)).toBeInstanceOf(IntersectionObserverHooks);
  });

  it('uses the hooks from provideLazyLoadImage when the component imports the directive (#569)', () => {
    TestBed.configureTestingModule({ providers: [provideLazyLoadImage(CustomHooks)] });
    const img = render(ViaDirectiveComponent);
    expect(loadImageSpy).toHaveBeenCalledWith('https://example.com/b.jpg');
    expect(img.src).toBe('https://example.com/b.jpg?custom');
  });

  it('uses the hooks from provideLazyLoadImage when the component imports LazyLoadImageModule (#569)', () => {
    TestBed.configureTestingModule({ providers: [provideLazyLoadImage(CustomHooks)] });
    const img = render(ViaModuleComponent);
    expect(loadImageSpy).toHaveBeenCalledWith('https://example.com/a.jpg');
    expect(img.src).toBe('https://example.com/a.jpg?custom');
  });

  it('still honours a plain LAZYLOAD_IMAGE_HOOKS provider', () => {
    TestBed.configureTestingModule({ providers: [{ provide: LAZYLOAD_IMAGE_HOOKS, useClass: CustomHooks }] });
    render(ViaModuleComponent);
    expect(loadImageSpy).toHaveBeenCalledTimes(1);
  });
});
