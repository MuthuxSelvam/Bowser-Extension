// Motion Detective V2 - Technology Attributors
// These functions attempt to ATTRIBUTE detected behaviors to specific libraries.
// Attribution is PROBABILISTIC, never absolute.

import type { BehaviorDetection } from '../../../types';
import { elementToMapping } from '../../engine/element-mapper';

// =============================================================================
// GSAP Attribution
// =============================================================================

interface GSAPGlobal {
    version?: string;
    plugins?: Record<string, unknown>;
}

interface ScrollTriggerGlobal {
    getAll?: () => ScrollTriggerInstance[];
    version?: string;
}

interface ScrollTriggerInstance {
    trigger?: Element;
    pin?: Element | boolean;
    vars?: {
        scrub?: boolean | number;
        snap?: unknown;
        horizontal?: boolean;
        markers?: boolean;
    };
}

/**
 * Checks if GSAP is present and returns version info.
 */
export function checkGSAP(): { present: boolean; version?: string } {
    const gsap = (window as unknown as { gsap?: GSAPGlobal }).gsap;
    return {
        present: !!gsap,
        version: gsap?.version,
    };
}

/**
 * Checks if ScrollTrigger plugin is loaded.
 */
export function checkScrollTrigger(): { present: boolean; version?: string } {
    const st = (window as unknown as { ScrollTrigger?: ScrollTriggerGlobal }).ScrollTrigger;
    return {
        present: !!st,
        version: st?.version,
    };
}

/**
 * Gets all active ScrollTrigger instances and extracts behaviors.
 * Creates descriptive names based on combined features.
 */
export function getScrollTriggerBehaviors(): BehaviorDetection[] {
    const st = (window as unknown as { ScrollTrigger?: ScrollTriggerGlobal }).ScrollTrigger;
    if (!st?.getAll) return [];

    const triggers = st.getAll();
    const results: BehaviorDetection[] = [];
    let idCounter = 0;

    for (const trigger of triggers) {
        const isPinned = !!trigger.pin;
        const isScrub = trigger.vars?.scrub !== undefined;
        const isHorizontal = !!trigger.vars?.horizontal;
        const isSnap = !!trigger.vars?.snap;
        const hasMarkers = !!trigger.vars?.markers;

        const triggerElement = trigger.trigger instanceof Element ? trigger.trigger : null;

        // Build descriptive name based on features
        const features: string[] = [];
        if (isPinned) features.push('Pin');
        if (isScrub) features.push('Scrub');
        if (isSnap) features.push('Snap');
        if (isHorizontal) features.push('Horizontal');

        // Create a descriptive name
        let name = 'GSAP ScrollTrigger';
        let description = 'ScrollTrigger animation';

        if (isHorizontal && isPinned && isScrub) {
            name = 'GSAP Horizontal Scroll Gallery';
            description = `Horizontal scroll with ${features.join(' + ')}`;
        } else if (isHorizontal && isPinned) {
            name = 'GSAP Horizontal Pin Section';
            description = 'Horizontal scrolling pinned section';
        } else if (isPinned && isScrub && isSnap) {
            name = 'GSAP Snap Scroll Section';
            description = `Pinned section with scrub and snap (${features.join(' + ')})`;
        } else if (isPinned && isScrub) {
            name = 'GSAP Scrub Pin Section';
            description = 'Pinned section with scroll-linked animation';
        } else if (isPinned) {
            name = 'GSAP Pin Section';
            description = 'Element pinned during scroll';
        } else if (isScrub) {
            name = 'GSAP Scrub Animation';
            description = 'Animation progress linked to scroll position';
        }

        // Only add one entry per trigger (the most specific)
        results.push({
            id: `gsap-st-${++idCounter}`,
            behaviorType: 'scroll',
            name,
            description,
            confidence: 0.95,
            element: elementToMapping(triggerElement),
            attribution: {
                technology: 'GSAP ScrollTrigger',
                module: 'ScrollTrigger',
                confidence: 0.98,
            },
            evidence: {
                pin: isPinned,
                scrub: isScrub ? trigger.vars?.scrub : false,
                horizontal: isHorizontal,
                snap: isSnap,
                markers: hasMarkers,
                features: features.join(' + '),
            },
        });
    }

    return results;
}

// =============================================================================
// Framer Motion Attribution
// =============================================================================

interface FramerGlobal {
    version?: string;
}

/**
 * Checks if Framer Motion is present.
 */
export function checkFramerMotion(): { present: boolean } {
    const hasFramer = !!(
        (window as unknown as { __FRAMER__?: FramerGlobal }).__FRAMER__ ||
        (window as unknown as { __framer_importFromPackage?: unknown }).__framer_importFromPackage ||
        document.querySelector('[data-framer-component-type]') ||
        document.querySelector('[data-framer-appear-id]')
    );

    return { present: hasFramer };
}

/**
 * Detects Framer Motion animations from data attributes and infers animation type.
 */
export function getFramerMotionBehaviors(): BehaviorDetection[] {
    const results: BehaviorDetection[] = [];
    let idCounter = 0;

    // Helper to infer animation type from computed style
    const inferAnimationType = (el: Element): { type: string; details: string } => {
        const style = window.getComputedStyle(el);
        const transform = style.transform;
        const opacity = style.opacity;

        let type = 'Motion';
        const details: string[] = [];

        if (opacity !== '1') details.push('Fade');

        if (transform !== 'none') {
            if (transform.includes('matrix') || transform.includes('scale')) details.push('Scale');
            if (transform.includes('translate3d') || transform.includes('translate')) details.push('Move');
            if (transform.includes('rotate')) details.push('Rotate');
            if (transform.includes('skew')) details.push('Skew');
        }

        if (details.length > 0) {
            type = details.join(' + ');
        } else {
            type = 'Unknown Motion';
        }

        return { type, details: details.join(', ') };
    };

    // Appear animations
    const appearElements = document.querySelectorAll('[data-framer-appear-id]');
    for (const el of appearElements) {
        const { type } = inferAnimationType(el);
        results.push({
            id: `framer-appear-${++idCounter}`,
            behaviorType: 'motion',
            name: `Framer ${type} Animation`,
            description: `Appear animation detected (${type})`,
            confidence: 0.88,
            element: elementToMapping(el),
            attribution: {
                technology: 'Framer Motion',
                confidence: 0.92,
            },
            evidence: {
                dataAttribute: 'data-framer-appear-id',
                value: el.getAttribute('data-framer-appear-id'),
                inferredType: type,
            },
        });
    }

    // Layout animations
    const layoutElements = document.querySelectorAll('[data-framer-layout-id]');
    for (const el of layoutElements) {
        results.push({
            id: `framer-layout-${++idCounter}`,
            behaviorType: 'layout',
            name: 'Framer Layout Animation',
            description: 'Shared layout transition (Magic Motion)',
            confidence: 0.9,
            element: elementToMapping(el),
            attribution: {
                technology: 'Framer Motion',
                module: 'Layout Animations',
                confidence: 0.94,
            },
            evidence: {
                dataAttribute: 'data-framer-layout-id',
                value: el.getAttribute('data-framer-layout-id'),
            },
        });
    }

    return results;
}

// =============================================================================
// Three.js Attribution
// =============================================================================

interface ThreeGlobal {
    REVISION?: string;
}

/**
 * Checks if Three.js is present.
 */
export function checkThreeJS(): { present: boolean; version?: string } {
    const THREE = (window as unknown as { THREE?: ThreeGlobal }).THREE;
    return {
        present: !!THREE,
        version: THREE?.REVISION,
    };
}

/**
 * Attributes 3D canvas behaviors to Three.js if detected.
 */
export function attributeThreeJS(behaviors: BehaviorDetection[]): void {
    const threeInfo = checkThreeJS();
    if (!threeInfo.present) return;

    for (const behavior of behaviors) {
        if (behavior.behaviorType === '3d' && !behavior.attribution) {
            behavior.attribution = {
                technology: 'Three.js',
                confidence: 0.85, // Not 100% certain which canvas belongs to Three.js
            };
            behavior.evidence = {
                ...behavior.evidence,
                threeJSVersion: threeInfo.version,
            };
        }
    }
}

// =============================================================================
// Lottie Attribution
// =============================================================================

/**
 * Checks if Lottie is present.
 */
export function checkLottie(): { present: boolean } {
    const hasLottie = !!(
        (window as unknown as { lottie?: unknown }).lottie ||
        (window as unknown as { bodymovin?: unknown }).bodymovin ||
        document.querySelector('lottie-player') ||
        document.querySelector('dotlottie-player')
    );
    return { present: hasLottie };
}

/**
 * Detects Lottie player elements.
 */
export function getLottieBehaviors(): BehaviorDetection[] {
    const results: BehaviorDetection[] = [];
    let idCounter = 0;

    const players = document.querySelectorAll('lottie-player, dotlottie-player');
    for (const player of players) {
        const isLooping = player.hasAttribute('loop');
        const isAutoplay = player.hasAttribute('autoplay');

        results.push({
            id: `lottie-${++idCounter}`,
            behaviorType: 'motion',
            name: 'Lottie Animation',
            description: 'Lottie player element',
            confidence: 0.95,
            element: elementToMapping(player),
            attribution: {
                technology: 'Lottie',
                confidence: 0.98,
            },
            evidence: {
                loop: isLooping,
                autoplay: isAutoplay,
                src: player.getAttribute('src'),
            },
        });
    }

    return results;
}
