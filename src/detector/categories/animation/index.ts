// Motion Detective V2 - Animation Category Detector
// Combines behavior sensors with technology attributors.

import { BaseDetector } from '../../engine';
import type { BehaviorDetection } from '../../../types';

// Sensors (behavior-first)
import {
    detectPinnedElements,
    detectHorizontalScrollPatterns,
    detectScrollDrivenAnimations,
    detectSpringMotion,
    detect3DScenes,
} from './sensors';

// Attributors (technology-second)
import {
    checkGSAP,
    checkScrollTrigger,
    getScrollTriggerBehaviors,
    checkFramerMotion,
    getFramerMotionBehaviors,
    checkThreeJS,
    attributeThreeJS,
    checkLottie,
    getLottieBehaviors,
} from './attributors';

/**
 * AnimationDetector: Detects animation and motion behaviors.
 *
 * Strategy:
 * 1. Run library-agnostic SENSORS first (detect behaviors without knowing the library).
 * 2. Run library-specific ATTRIBUTORS to enrich detections with technology info.
 * 3. Merge and deduplicate results.
 */
export class AnimationDetector extends BaseDetector {
    name = 'AnimationDetector';

    detect(): BehaviorDetection[] {
        const results: BehaviorDetection[] = [];

        // =========================================================================
        // STEP 1: Library-Agnostic Behavior Sensors
        // =========================================================================
        const pinnedBehaviors = detectPinnedElements();
        const horizontalBehaviors = detectHorizontalScrollPatterns();
        const scrollDrivenBehaviors = detectScrollDrivenAnimations();
        const springBehaviors = detectSpringMotion();
        const threeDScenes = detect3DScenes();

        results.push(
            ...pinnedBehaviors,
            ...horizontalBehaviors,
            ...scrollDrivenBehaviors,
            ...springBehaviors,
            ...threeDScenes
        );

        // =========================================================================
        // STEP 2: Library-Specific Deep Detection
        // =========================================================================

        // GSAP ScrollTrigger (provides high-confidence detections with attribution)
        if (checkGSAP().present && checkScrollTrigger().present) {
            const gsapBehaviors = getScrollTriggerBehaviors();
            results.push(...gsapBehaviors);
        }

        // Framer Motion
        if (checkFramerMotion().present) {
            const framerBehaviors = getFramerMotionBehaviors();
            results.push(...framerBehaviors);
        }

        // Lottie
        if (checkLottie().present) {
            const lottieBehaviors = getLottieBehaviors();
            results.push(...lottieBehaviors);
        }

        // =========================================================================
        // STEP 3: Attribution Pass (enrich generic behaviors with library info)
        // =========================================================================

        // If Three.js is present, attribute 3D canvas detections to it
        if (checkThreeJS().present) {
            attributeThreeJS(results);
        }

        // =========================================================================
        // STEP 4: Deduplicate by Element
        // =========================================================================
        // If the same element has both a generic detection (e.g., "Sticky Section")
        // AND a library-specific detection (e.g., "GSAP ScrollTrigger Pin"),
        // prefer the library-specific one (higher confidence).
        const deduped = this.deduplicateByElement(results);

        return deduped;
    }

    /**
     * Removes duplicate detections for the same element, keeping the one with higher confidence.
     */
    private deduplicateByElement(behaviors: BehaviorDetection[]): BehaviorDetection[] {
        const bySelector = new Map<string, BehaviorDetection>();

        for (const b of behaviors) {
            const key = `${b.element.selector}:${b.behaviorType}`;
            const existing = bySelector.get(key);

            if (!existing || b.confidence > existing.confidence) {
                bySelector.set(key, b);
            }
        }

        return Array.from(bySelector.values());
    }
}
