// Motion Detective V2 - 3D & WebGL Detector
// Detects Three.js, Spline, Babylon.js, PixiJS, p5.js, A-Frame

import { BaseDetector } from '../../engine';
import type { BehaviorDetection } from '../../../types';
import { elementToMapping } from '../../engine/element-mapper';

export class ThreeDDetector extends BaseDetector {
    name = 'ThreeDDetector';

    detect(): BehaviorDetection[] {
        const results: BehaviorDetection[] = [];
        let idCounter = 0;

        // Three.js
        const threejs = this.detectThreeJS();
        if (threejs) {
            results.push({
                id: `3d-threejs-${++idCounter}`,
                behaviorType: '3d',
                name: `Three.js ${threejs.version || ''}`.trim(),
                description: threejs.hasOrbitControls ? 'Three.js with OrbitControls' : 'Three.js 3D rendering',
                confidence: threejs.confidence,
                element: elementToMapping(threejs.canvas),
                attribution: { technology: 'Three.js', confidence: threejs.confidence },
                evidence: threejs,
            });
        }

        // Spline
        const spline = this.detectSpline();
        if (spline) {
            results.push({
                id: `3d-spline-${++idCounter}`,
                behaviorType: '3d',
                name: 'Spline 3D',
                description: 'Spline 3D scene embedded',
                confidence: spline.confidence,
                element: elementToMapping(spline.element),
                attribution: { technology: 'Spline', confidence: spline.confidence },
                evidence: spline,
            });
        }

        // Babylon.js
        const babylon = this.detectBabylon();
        if (babylon) {
            results.push({
                id: `3d-babylon-${++idCounter}`,
                behaviorType: '3d',
                name: 'Babylon.js',
                description: 'Babylon.js 3D engine',
                confidence: babylon.confidence,
                element: elementToMapping(document.body),
                attribution: { technology: 'Babylon.js', confidence: babylon.confidence },
                evidence: babylon,
            });
        }

        // PixiJS
        const pixi = this.detectPixi();
        if (pixi) {
            results.push({
                id: `3d-pixi-${++idCounter}`,
                behaviorType: '3d',
                name: 'PixiJS',
                description: 'PixiJS 2D WebGL renderer',
                confidence: pixi.confidence,
                element: elementToMapping(document.body),
                attribution: { technology: 'PixiJS', confidence: pixi.confidence },
                evidence: pixi,
            });
        }

        // A-Frame (WebXR)
        const aframe = this.detectAFrame();
        if (aframe) {
            results.push({
                id: `3d-aframe-${++idCounter}`,
                behaviorType: '3d',
                name: 'A-Frame',
                description: `A-Frame VR scene with ${aframe.entityCount} entities`,
                confidence: aframe.confidence,
                element: elementToMapping(aframe.scene),
                attribution: { technology: 'A-Frame', confidence: aframe.confidence },
                evidence: aframe,
            });
        }

        // WebGL Canvas (generic)
        const webglCanvases = this.detectWebGLCanvases();
        for (const canvas of webglCanvases) {
            if (!results.some(r => r.element.selector === elementToMapping(canvas).selector)) {
                results.push({
                    id: `3d-webgl-${++idCounter}`,
                    behaviorType: '3d',
                    name: 'WebGL Canvas',
                    description: 'WebGL rendering context',
                    confidence: 0.9,
                    element: elementToMapping(canvas),
                    evidence: { contextType: 'webgl' },
                });
            }
        }

        return results;
    }

    private detectThreeJS(): { confidence: number; version?: string; canvas: Element | null; hasOrbitControls?: boolean } | null {
        const win = window as unknown as Record<string, unknown>;
        if (win.THREE) {
            const THREE = win.THREE as { REVISION?: string; OrbitControls?: unknown };
            const canvas = document.querySelector('canvas');
            return {
                confidence: 0.98,
                version: THREE.REVISION,
                canvas,
                hasOrbitControls: !!THREE.OrbitControls || !!win.OrbitControls,
            };
        }
        return null;
    }

    private detectSpline(): { confidence: number; element: Element | null } | null {
        const splineViewer = document.querySelector('spline-viewer');
        if (splineViewer) return { confidence: 0.98, element: splineViewer };

        const splineIframe = document.querySelector('iframe[src*="spline.design"], iframe[src*="splinetool"]');
        if (splineIframe) return { confidence: 0.95, element: splineIframe };

        return null;
    }

    private detectBabylon(): { confidence: number } | null {
        const win = window as unknown as Record<string, unknown>;
        if (win.BABYLON) return { confidence: 0.98 };
        return null;
    }

    private detectPixi(): { confidence: number } | null {
        const win = window as unknown as Record<string, unknown>;
        if (win.PIXI) return { confidence: 0.98 };
        return null;
    }

    private detectAFrame(): { confidence: number; scene: Element | null; entityCount: number } | null {
        const scene = document.querySelector('a-scene');
        if (scene) {
            return {
                confidence: 0.98,
                scene,
                entityCount: scene.querySelectorAll('a-entity').length,
            };
        }
        return null;
    }

    private detectWebGLCanvases(): Element[] {
        const canvases = document.querySelectorAll('canvas');
        const webglCanvases: Element[] = [];
        for (const canvas of canvases) {
            try {
                const ctx = (canvas as HTMLCanvasElement).getContext('webgl2') || (canvas as HTMLCanvasElement).getContext('webgl');
                if (ctx) webglCanvases.push(canvas);
            } catch { /* ignore */ }
        }
        return webglCanvases;
    }
}
