// Motion Detective V2 - Scroll Library Detector
// Detects Locomotive Scroll, Lenis, AOS, ScrollMagic, and scroll behaviors

import { BaseDetector } from '../../engine';
import type { BehaviorDetection } from '../../../types';
import { elementToMapping } from '../../engine/element-mapper';

export class ScrollDetector extends BaseDetector {
    name = 'ScrollDetector';

    detect(): BehaviorDetection[] {
        const results: BehaviorDetection[] = [];
        let idCounter = 0;

        // =========================================================================
        // LOCOMOTIVE SCROLL
        // =========================================================================
        const locomotive = this.detectLocomotiveScroll();
        if (locomotive) {
            results.push({
                id: `scroll-locomotive-${++idCounter}`,
                behaviorType: 'scroll',
                name: 'Locomotive Scroll',
                description: `Smooth scroll with ${locomotive.parallaxElements} parallax elements`,
                confidence: locomotive.confidence,
                element: elementToMapping(locomotive.container),
                attribution: {
                    technology: 'Locomotive Scroll',
                    confidence: locomotive.confidence,
                },
                evidence: locomotive,
            });
        }

        // =========================================================================
        // LENIS
        // =========================================================================
        const lenis = this.detectLenis();
        if (lenis) {
            results.push({
                id: `scroll-lenis-${++idCounter}`,
                behaviorType: 'scroll',
                name: 'Lenis Smooth Scroll',
                description: 'Lenis smooth scrolling library',
                confidence: lenis.confidence,
                element: elementToMapping(document.body),
                attribution: {
                    technology: 'Lenis',
                    confidence: lenis.confidence,
                },
                evidence: lenis,
            });
        }

        // =========================================================================
        // AOS (Animate On Scroll)
        // =========================================================================
        const aos = this.detectAOS();
        if (aos) {
            results.push({
                id: `scroll-aos-${++idCounter}`,
                behaviorType: 'scroll',
                name: 'AOS Reveal Animations',
                description: `${aos.elementCount} elements with scroll reveal animations`,
                confidence: aos.confidence,
                element: elementToMapping(aos.elements[0]),
                attribution: {
                    technology: 'AOS (Animate On Scroll)',
                    confidence: aos.confidence,
                },
                evidence: aos,
            });
        }

        // =========================================================================
        // SCROLLMAGIC
        // =========================================================================
        const scrollMagic = this.detectScrollMagic();
        if (scrollMagic) {
            results.push({
                id: `scroll-scrollmagic-${++idCounter}`,
                behaviorType: 'scroll',
                name: 'ScrollMagic',
                description: `${scrollMagic.sceneCount} scroll scenes`,
                confidence: scrollMagic.confidence,
                element: elementToMapping(document.body),
                attribution: {
                    technology: 'ScrollMagic',
                    confidence: scrollMagic.confidence,
                },
                evidence: scrollMagic,
            });
        }

        // =========================================================================
        // INTERSECTION OBSERVER PATTERNS
        // =========================================================================
        const lazyLoad = this.detectLazyLoadPatterns();
        if (lazyLoad) {
            results.push({
                id: `scroll-lazy-${++idCounter}`,
                behaviorType: 'scroll',
                name: 'Lazy Loading',
                description: `${lazyLoad.count} lazy-loaded images/elements`,
                confidence: lazyLoad.confidence,
                element: elementToMapping(lazyLoad.elements[0]),
                attribution: {
                    technology: 'Intersection Observer / Lazy Loading',
                    confidence: lazyLoad.confidence,
                },
                evidence: lazyLoad,
            });
        }

        // =========================================================================
        // FULLPAGE.JS
        // =========================================================================
        const fullpage = this.detectFullPage();
        if (fullpage) {
            results.push({
                id: `scroll-fullpage-${++idCounter}`,
                behaviorType: 'scroll',
                name: 'fullPage.js',
                description: `Full-screen sections with ${fullpage.sectionCount} slides`,
                confidence: fullpage.confidence,
                element: elementToMapping(fullpage.container),
                attribution: {
                    technology: 'fullPage.js',
                    confidence: fullpage.confidence,
                },
                evidence: fullpage,
            });
        }

        // =========================================================================
        // SCROLL SNAP (CSS)
        // =========================================================================
        const scrollSnap = this.detectScrollSnap();
        if (scrollSnap.length > 0) {
            results.push({
                id: `scroll-snap-${++idCounter}`,
                behaviorType: 'scroll',
                name: 'CSS Scroll Snap',
                description: `${scrollSnap.length} container(s) with scroll snapping`,
                confidence: 0.95,
                element: elementToMapping(scrollSnap[0]),
                attribution: {
                    technology: 'CSS Scroll Snap',
                    confidence: 0.95,
                },
                evidence: { containers: scrollSnap.length },
            });
        }

        return results;
    }

    // ===========================================================================
    // DETECTION METHODS
    // ===========================================================================

    private detectLocomotiveScroll(): { confidence: number; container: Element | null; parallaxElements: number; direction?: string } | null {
        const win = window as unknown as Record<string, unknown>;

        if (win.LocomotiveScroll) {
            const container = document.querySelector('[data-scroll-container]');
            const parallaxElements = document.querySelectorAll('[data-scroll-speed]');
            const horizontalElements = document.querySelectorAll('[data-scroll-direction="horizontal"]');

            const direction = horizontalElements.length > 0 ? 'Horizontal' : 'Vertical';

            return {
                confidence: 0.98,
                container,
                parallaxElements: parallaxElements.length,
                direction,
            };
        }

        // Check for data attributes without global
        const dataScrollContainer = document.querySelector('[data-scroll-container]');
        if (dataScrollContainer) {
            const horizontalElements = document.querySelectorAll('[data-scroll-direction="horizontal"]');
            return {
                confidence: 0.85,
                container: dataScrollContainer,
                parallaxElements: document.querySelectorAll('[data-scroll-speed]').length,
                direction: horizontalElements.length > 0 ? 'Horizontal' : 'Vertical',
            };
        }

        return null;
    }

    private detectLenis(): { confidence: number; orientation?: string } | null {
        const win = window as unknown as Record<string, unknown>;

        // Check for Lenis instance on window (often attached by users)
        const lenis = (win.lenis || win.Lenis) as { options?: { orientation?: string }; direction?: number } | undefined;

        if (lenis) {
            return {
                confidence: 0.98,
                orientation: lenis.options?.orientation || (lenis.direction === 0 ? 'Horizontal' : 'Vertical')
            };
        }

        // Check for Lenis wrapper class
        if (document.querySelector('.lenis, .lenis-wrapper')) {
            const isHorizontal = document.querySelector('[data-lenis-prevent="horizontal"]');
            return {
                confidence: 0.8,
                orientation: isHorizontal ? 'Horizontal' : 'Vertical'
            };
        }

        return null;
    }

    private detectAOS(): { confidence: number; elementCount: number; elements: Element[] } | null {
        const win = window as unknown as Record<string, unknown>;
        const aosElements = document.querySelectorAll('[data-aos]');

        if (win.AOS && aosElements.length > 0) {
            return {
                confidence: 0.98,
                elementCount: aosElements.length,
                elements: Array.from(aosElements),
            };
        }

        if (aosElements.length > 0) {
            return {
                confidence: 0.85,
                elementCount: aosElements.length,
                elements: Array.from(aosElements),
            };
        }

        return null;
    }

    private detectScrollMagic(): { confidence: number; sceneCount: number } | null {
        const win = window as unknown as Record<string, unknown>;

        if (win.ScrollMagic) {
            return { confidence: 0.98, sceneCount: 0 };
        }

        // Check for ScrollMagic debug indicators
        if (document.querySelector('.scrollmagic-pin-spacer')) {
            return { confidence: 0.9, sceneCount: document.querySelectorAll('.scrollmagic-pin-spacer').length };
        }

        return null;
    }

    private detectLazyLoadPatterns(): { confidence: number; count: number; elements: Element[] } | null {
        const lazyElements = document.querySelectorAll('[loading="lazy"], [data-src], .lazyload, .lazy');

        if (lazyElements.length >= 3) {
            return {
                confidence: 0.85,
                count: lazyElements.length,
                elements: Array.from(lazyElements),
            };
        }

        return null;
    }

    private detectFullPage(): { confidence: number; sectionCount: number; container: Element | null } | null {
        const win = window as unknown as Record<string, unknown>;

        if (win.fullpage_api || document.querySelector('#fullpage, .fullpage-wrapper')) {
            const container = document.querySelector('#fullpage, .fullpage-wrapper');
            const sections = container?.querySelectorAll('.section, .fp-section');
            return {
                confidence: 0.95,
                sectionCount: sections?.length || 0,
                container,
            };
        }

        return null;
    }

    private detectScrollSnap(): Element[] {
        const containers: Element[] = [];
        const allElements = document.querySelectorAll('*');

        for (let i = 0; i < Math.min(allElements.length, 200); i++) {
            const style = getComputedStyle(allElements[i]);
            if (style.scrollSnapType && style.scrollSnapType !== 'none') {
                containers.push(allElements[i]);
            }
        }

        return containers;
    }
}
