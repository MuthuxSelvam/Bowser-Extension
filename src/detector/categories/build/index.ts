// Motion Detective V2 - Build Tools Detector
// Detects Vite, Webpack, Parcel, Turbopack

import { BaseDetector } from '../../engine';
import type { BehaviorDetection } from '../../../types';
import { elementToMapping } from '../../engine/element-mapper';

export class BuildDetector extends BaseDetector {
    name = 'BuildDetector';

    detect(): BehaviorDetection[] {
        const results: BehaviorDetection[] = [];
        let idCounter = 0;
        const win = window as unknown as Record<string, unknown>;

        // Vite
        if (win.__vite_is_modern_browser || this.hasViteScripts()) {
            results.push({
                id: `build-vite-${++idCounter}`,
                behaviorType: 'build',
                name: 'Vite',
                description: 'Vite build tool',
                confidence: 0.95,
                element: elementToMapping(document.body),
                attribution: { technology: 'Vite', confidence: 0.95 },
                evidence: {},
            });
        }

        // Webpack
        if (win.webpackChunk || win.webpackJsonp || win.__webpack_require__) {
            results.push({
                id: `build-webpack-${++idCounter}`,
                behaviorType: 'build',
                name: 'Webpack',
                description: 'Webpack bundler',
                confidence: 0.95,
                element: elementToMapping(document.body),
                attribution: { technology: 'Webpack', confidence: 0.95 },
                evidence: {},
            });
        }

        // Parcel
        if (win.parcelRequire) {
            results.push({
                id: `build-parcel-${++idCounter}`,
                behaviorType: 'build',
                name: 'Parcel',
                description: 'Parcel bundler',
                confidence: 0.95,
                element: elementToMapping(document.body),
                attribution: { technology: 'Parcel', confidence: 0.95 },
                evidence: {},
            });
        }

        // Turbopack (Next.js 13+)
        if (win.__turbopack_load__) {
            results.push({
                id: `build-turbopack-${++idCounter}`,
                behaviorType: 'build',
                name: 'Turbopack',
                description: 'Turbopack bundler (Next.js)',
                confidence: 0.95,
                element: elementToMapping(document.body),
                attribution: { technology: 'Turbopack', confidence: 0.95 },
                evidence: {},
            });
        }

        return results;
    }

    private hasViteScripts(): boolean {
        const scripts = document.querySelectorAll('script[src]');
        for (const script of scripts) {
            const src = (script as HTMLScriptElement).src;
            if (src.includes('@vite/client') || src.includes('/@vite/')) {
                return true;
            }
        }
        return false;
    }
}
