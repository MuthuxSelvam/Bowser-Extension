// Motion Detective V2 - Detector Entry Point
// Runs in the MAIN world to access window objects.
// Instantiates the DetectionEngine, registers all detectors, and posts results.

import { DetectionEngine } from './engine';
import { AnimationDetector } from './categories/animation';
import { FrameworkDetector } from './categories/frameworks';
import { ScrollDetector } from './categories/scroll';
import { StylingDetector } from './categories/styling';
import { ThreeDDetector } from './categories/3d';
import { AnalyticsDetector } from './categories/analytics';
import { FontsDetector } from './categories/fonts';
import { IconsDetector } from './categories/icons';
import { MediaDetector } from './categories/media';
import { StateDetector } from './categories/state';
import { CMSDetector } from './categories/cms';
import { BuildDetector } from './categories/build';

/**
 * Main execution function.
 * Called immediately when the script is injected.
 */
function main(): void {
    try {
        // 1. Create the engine
        const engine = new DetectionEngine();

        // 2. Register ALL detectors (full coverage)
        engine.registerDetector(new AnimationDetector());
        engine.registerDetector(new FrameworkDetector());
        engine.registerDetector(new ScrollDetector());
        engine.registerDetector(new StylingDetector());
        engine.registerDetector(new ThreeDDetector());
        engine.registerDetector(new AnalyticsDetector());
        engine.registerDetector(new FontsDetector());
        engine.registerDetector(new IconsDetector());
        engine.registerDetector(new MediaDetector());
        engine.registerDetector(new StateDetector());
        engine.registerDetector(new CMSDetector());
        engine.registerDetector(new BuildDetector());

        // 3. Run the scan
        const result = engine.scan();

        // 4. Post the result to the content script (isolated world)
        window.postMessage(
            {
                type: 'MOTION_DETECTIVE_V2_RESULT',
                payload: result,
            },
            '*'
        );

        console.log('[Motion Detective V2] Scan complete:', result);
        console.log(`[Motion Detective V2] Found ${result.behaviors.length} behaviors in ${result.scanDuration.toFixed(2)}ms`);
    } catch (error) {
        console.error('[Motion Detective V2] Fatal error during scan:', error);

        // Post an error result
        window.postMessage(
            {
                type: 'MOTION_DETECTIVE_V2_RESULT',
                payload: {
                    url: window.location.href,
                    timestamp: Date.now(),
                    scanDuration: 0,
                    behaviors: [],
                    errors: [error instanceof Error ? error.message : 'Unknown fatal error'],
                },
            },
            '*'
        );
    }
}

// Execute immediately
main();
