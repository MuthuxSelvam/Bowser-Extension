// Motion Detective V2 - Analytics Detector
// Detects GA4, Segment, Mixpanel, Amplitude, Hotjar, PostHog, FullStory

import { BaseDetector } from '../../engine';
import type { BehaviorDetection } from '../../../types';
import { elementToMapping } from '../../engine/element-mapper';

export class AnalyticsDetector extends BaseDetector {
    name = 'AnalyticsDetector';

    detect(): BehaviorDetection[] {
        const results: BehaviorDetection[] = [];
        let idCounter = 0;
        const win = window as unknown as Record<string, unknown>;

        // Google Analytics 4
        if (win.gtag || win.dataLayer) {
            results.push({
                id: `analytics-ga4-${++idCounter}`,
                behaviorType: 'analytics',
                name: 'Google Analytics 4',
                description: 'GA4 tracking active',
                confidence: 0.95,
                element: elementToMapping(document.body),
                attribution: { technology: 'Google Analytics', module: 'GA4', confidence: 0.95 },
                evidence: { hasGtag: !!win.gtag, hasDataLayer: !!win.dataLayer },
            });
        }

        // Segment
        if (win.analytics && typeof (win.analytics as Record<string, unknown>).track === 'function') {
            results.push({
                id: `analytics-segment-${++idCounter}`,
                behaviorType: 'analytics',
                name: 'Segment',
                description: 'Segment analytics',
                confidence: 0.95,
                element: elementToMapping(document.body),
                attribution: { technology: 'Segment', confidence: 0.95 },
                evidence: {},
            });
        }

        // Mixpanel
        if (win.mixpanel) {
            results.push({
                id: `analytics-mixpanel-${++idCounter}`,
                behaviorType: 'analytics',
                name: 'Mixpanel',
                description: 'Mixpanel analytics',
                confidence: 0.95,
                element: elementToMapping(document.body),
                attribution: { technology: 'Mixpanel', confidence: 0.95 },
                evidence: {},
            });
        }

        // Amplitude
        if (win.amplitude) {
            results.push({
                id: `analytics-amplitude-${++idCounter}`,
                behaviorType: 'analytics',
                name: 'Amplitude',
                description: 'Amplitude analytics',
                confidence: 0.95,
                element: elementToMapping(document.body),
                attribution: { technology: 'Amplitude', confidence: 0.95 },
                evidence: {},
            });
        }

        // Hotjar
        if (win.hj || win._hjSettings) {
            results.push({
                id: `analytics-hotjar-${++idCounter}`,
                behaviorType: 'analytics',
                name: 'Hotjar',
                description: 'Hotjar heatmaps & recordings',
                confidence: 0.95,
                element: elementToMapping(document.body),
                attribution: { technology: 'Hotjar', confidence: 0.95 },
                evidence: {},
            });
        }

        // PostHog
        if (win.posthog) {
            results.push({
                id: `analytics-posthog-${++idCounter}`,
                behaviorType: 'analytics',
                name: 'PostHog',
                description: 'PostHog product analytics',
                confidence: 0.95,
                element: elementToMapping(document.body),
                attribution: { technology: 'PostHog', confidence: 0.95 },
                evidence: {},
            });
        }

        // FullStory
        if (win.FS || win._fs_initialized) {
            results.push({
                id: `analytics-fullstory-${++idCounter}`,
                behaviorType: 'analytics',
                name: 'FullStory',
                description: 'FullStory session replay',
                confidence: 0.95,
                element: elementToMapping(document.body),
                attribution: { technology: 'FullStory', confidence: 0.95 },
                evidence: {},
            });
        }

        // Clarity (Microsoft)
        if (win.clarity) {
            results.push({
                id: `analytics-clarity-${++idCounter}`,
                behaviorType: 'analytics',
                name: 'Microsoft Clarity',
                description: 'Clarity heatmaps',
                confidence: 0.95,
                element: elementToMapping(document.body),
                attribution: { technology: 'Microsoft Clarity', confidence: 0.95 },
                evidence: {},
            });
        }

        return results;
    }
}
