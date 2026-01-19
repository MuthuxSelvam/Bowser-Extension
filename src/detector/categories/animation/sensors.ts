// Motion Detective V2 - Behavior Sensors (Library-Agnostic)
// These functions detect BEHAVIORS, not libraries.
// They work regardless of which animation library is used.

import type { BehaviorDetection } from '../../../types';
import { PERF_MAX_ELEMENTS } from '../../../types';
import { elementToMapping } from '../../engine/element-mapper';

// Unique ID generator
let sensorIdCounter = 0;
const generateId = (prefix: string) => `${prefix}-${++sensorIdCounter}`;

/**
 * Detects elements that are pinned during scroll (position: fixed or sticky).
 * Works for: GSAP ScrollTrigger, CSS sticky, custom JS.
 */
export function detectPinnedElements(): BehaviorDetection[] {
    const results: BehaviorDetection[] = [];
    const allElements = document.querySelectorAll('*');
    let checked = 0;

    for (const el of allElements) {
        if (checked++ >= PERF_MAX_ELEMENTS) break;

        const style = getComputedStyle(el);
        const position = style.position;

        if (position === 'fixed' || position === 'sticky') {
            const rect = el.getBoundingClientRect();

            // Heuristic: Pinned sections are usually tall or wide
            const isSignificant =
                rect.height > window.innerHeight * 0.3 ||
                rect.width > window.innerWidth * 0.5;

            if (isSignificant) {
                results.push({
                    id: generateId('pin'),
                    behaviorType: 'scroll',
                    name: position === 'sticky' ? 'Sticky Section' : 'Fixed Section',
                    description: `Element with position: ${position}`,
                    confidence: 0.85,
                    element: elementToMapping(el),
                    evidence: {
                        position,
                        height: rect.height,
                        width: rect.width,
                    },
                });
            }
        }
    }

    return results;
}

/**
 * Detects horizontal scroll layouts.
 * Works for: GSAP horizontal scroll, CSS overflow-x, custom JS.
 */
export function detectHorizontalScrollPatterns(): BehaviorDetection[] {
    const results: BehaviorDetection[] = [];
    const containers = document.querySelectorAll('*');
    let checked = 0;

    for (const container of containers) {
        if (checked++ >= PERF_MAX_ELEMENTS) break;

        const style = getComputedStyle(container);
        const overflowX = style.overflowX;
        const children = Array.from(container.children);

        if (children.length < 3) continue;

        // Check if children are laid out horizontally
        const containerRect = container.getBoundingClientRect();
        const totalChildWidth = children.reduce((sum, child) => {
            return sum + child.getBoundingClientRect().width;
        }, 0);

        const hasWideContent = totalChildWidth > containerRect.width * 1.5;
        const isScrollable = overflowX === 'scroll' || overflowX === 'auto';

        if (hasWideContent) {
            results.push({
                id: generateId('hscroll'),
                behaviorType: 'scroll',
                name: 'Horizontal Scroll Layout',
                description: isScrollable
                    ? 'Container with horizontal scrolling'
                    : 'Wide content suggesting horizontal scroll animation',
                confidence: isScrollable ? 0.9 : 0.6,
                element: elementToMapping(container),
                evidence: {
                    overflowX,
                    containerWidth: containerRect.width,
                    totalChildWidth,
                    childCount: children.length,
                },
            });
        }
    }

    return results;
}

/**
 * Detects elements with scroll-linked transforms.
 * This is a one-shot heuristic check (not a continuous observer).
 * For deeper detection, the attributor will check GSAP ScrollTrigger.
 */
export function detectScrollDrivenAnimations(): BehaviorDetection[] {
    const results: BehaviorDetection[] = [];
    const candidates = document.querySelectorAll('[style*="transform"], [class*="parallax"], [data-scroll], [data-speed]');

    let checked = 0;
    for (const el of candidates) {
        if (checked++ >= PERF_MAX_ELEMENTS) break;

        const style = getComputedStyle(el);
        if (style.transform !== 'none') {
            results.push({
                id: generateId('scroll-anim'),
                behaviorType: 'scroll',
                name: 'Scroll-Driven Animation',
                description: 'Element with transform that may be scroll-linked',
                confidence: 0.5, // Low confidence, needs attribution
                element: elementToMapping(el),
                evidence: {
                    transform: style.transform,
                    hasDataScroll: el.hasAttribute('data-scroll'),
                    hasDataSpeed: el.hasAttribute('data-speed'),
                },
            });
        }
    }

    return results;
}

/**
 * Detects elements with spring-like motion (easing curves).
 * Works for: Framer Motion, React Spring, CSS springs.
 */
export function detectSpringMotion(): BehaviorDetection[] {
    const results: BehaviorDetection[] = [];
    const allElements = document.querySelectorAll('*');
    let checked = 0;

    // Common spring-like cubic-bezier patterns
    const springPatterns = [
        'cubic-bezier(0.34, 1.56',   // Overshoot (spring)
        'cubic-bezier(0.175, 0.885', // Ease-out-back
        'cubic-bezier(0.68, -0.55',  // Ease-in-back
        'spring(',                   // CSS spring (future)
    ];

    for (const el of allElements) {
        if (checked++ >= PERF_MAX_ELEMENTS) break;

        const style = getComputedStyle(el);
        const timing = style.transitionTimingFunction || '';
        const animation = style.animationTimingFunction || '';

        const combined = `${timing} ${animation}`;

        for (const pattern of springPatterns) {
            if (combined.includes(pattern)) {
                results.push({
                    id: generateId('spring'),
                    behaviorType: 'motion',
                    name: 'Spring Animation',
                    description: 'Element using spring-like easing',
                    confidence: 0.7,
                    element: elementToMapping(el),
                    evidence: {
                        transitionTimingFunction: timing,
                        animationTimingFunction: animation,
                        matchedPattern: pattern,
                    },
                });
                break; // Only one detection per element
            }
        }
    }

    return results;
}

/**
 * Detects WebGL/Canvas 3D rendering.
 * Works for: Three.js, Babylon.js, raw WebGL.
 */
export function detect3DScenes(): BehaviorDetection[] {
    const results: BehaviorDetection[] = [];
    const canvases = document.querySelectorAll('canvas');

    for (const canvas of canvases) {
        let context: WebGLRenderingContext | WebGL2RenderingContext | null = null;

        try {
            context = canvas.getContext('webgl2') || canvas.getContext('webgl');
        } catch {
            // Context retrieval failed
        }

        if (context) {
            const rect = canvas.getBoundingClientRect();
            results.push({
                id: generateId('3d'),
                behaviorType: '3d',
                name: 'WebGL Canvas',
                description: '3D rendering context detected',
                confidence: 0.95,
                element: elementToMapping(canvas),
                evidence: {
                    contextType: context instanceof WebGL2RenderingContext ? 'webgl2' : 'webgl',
                    width: rect.width,
                    height: rect.height,
                },
            });
        }
    }

    return results;
}
