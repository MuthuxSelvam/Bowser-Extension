// Motion Detective V2 - Detection Engine
// Orchestrates all category detectors and aggregates results.

import type { BehaviorDetection, DetectionResult } from '../../types';
import { PERF_MAX_SCAN_TIME_MS } from '../../types';

/**
 * Base class for all category detectors.
 * Subclasses implement the `detect()` method.
 */
export abstract class BaseDetector {
    abstract name: string;

    /**
     * Run detection and return an array of BehaviorDetections.
     * Implementations must respect the performance budget.
     */
    abstract detect(): BehaviorDetection[];

    /**
     * Safely check if a global variable exists on the window object.
     */
    protected hasGlobal(name: string): boolean {
        try {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const win = window as unknown as Record<string, unknown>;
            return name in win && win[name] !== undefined;
        } catch {
            return false;
        }
    }

    /**
     * Safely get a global variable.
     */
    protected getGlobal<T>(name: string): T | undefined {
        try {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const win = window as unknown as Record<string, unknown>;
            return win[name] as T;
        } catch {
            return undefined;
        }
    }
}

/**
 * The main detection engine.
 * Runs all registered detectors and aggregates results.
 */
export class DetectionEngine {
    private detectors: BaseDetector[] = [];
    private errors: string[] = [];

    /**
     * Register a detector to be run during scans.
     */
    registerDetector(detector: BaseDetector): void {
        this.detectors.push(detector);
    }

    /**
     * Run all registered detectors and return a unified DetectionResult.
     */
    scan(): DetectionResult {
        const startTime = performance.now();
        const behaviors: BehaviorDetection[] = [];
        this.errors = [];

        for (const detector of this.detectors) {
            const detectorStart = performance.now();

            try {
                const results = detector.detect();
                behaviors.push(...results);
            } catch (error) {
                const message = error instanceof Error ? error.message : 'Unknown error';
                this.errors.push(`[${detector.name}] ${message}`);
            }

            // Log a warning if a detector exceeds its budget (for debugging)
            const detectorDuration = performance.now() - detectorStart;
            if (detectorDuration > PERF_MAX_SCAN_TIME_MS) {
                console.warn(
                    `[Motion Detective] Detector "${detector.name}" exceeded budget: ${detectorDuration.toFixed(2)}ms`
                );
            }
        }

        const endTime = performance.now();

        return {
            url: window.location.href,
            timestamp: Date.now(),
            scanDuration: endTime - startTime,
            behaviors,
            errors: this.errors,
        };
    }
}
