import {
  Directive,
  ElementRef,
  EventEmitter,
  inject,
  OnInit,
  OnDestroy,
  Output,
  Input
} from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

/**
 * Directive to detect when user scrolls near the bottom of the element
 * Uses Intersection Observer API for efficient scroll detection
 * 
 * Usage: <div appInfiniteScroll (scrolledToBottom)="loadMore()">
 */
@Directive({
  selector: '[appInfiniteScroll]',
  standalone: true
})
export class InfiniteScrollDirective implements OnInit, OnDestroy {
  @Output() scrolledToBottom = new EventEmitter<void>();

  /**
   * Threshold in pixels from bottom to trigger event
   * Default is 200px
   */
  @Input() scrollThreshold = 200;

  private readonly el = inject(ElementRef);
  private readonly destroy$ = new Subject<void>();
  private intersectionObserver: IntersectionObserver | null = null;

  ngOnInit(): void {
    this.setupIntersectionObserver();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    
    if (this.intersectionObserver) {
      this.intersectionObserver.disconnect();
    }
  }

  private setupIntersectionObserver(): void {
    // Create a sentinel element at the bottom
    const sentinel = document.createElement('div');
    sentinel.id = 'infinite-scroll-sentinel';
    sentinel.style.height = '1px';
    sentinel.style.visibility = 'hidden';

    this.el.nativeElement.appendChild(sentinel);

    // Configure intersection observer
    const options: IntersectionObserverInit = {
      root: null, // null means observe against viewport
      rootMargin: `${this.scrollThreshold}px`,
      threshold: 0.01
    };

    this.intersectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            this.scrolledToBottom.emit();
          }
        });
      },
      options
    );

    this.intersectionObserver.observe(sentinel);
  }
}
