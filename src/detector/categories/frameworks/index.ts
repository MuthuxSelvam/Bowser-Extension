// Motion Detective V2 - Framework Detector
// Detects React, Vue, Next.js, Svelte, Angular, and other frameworks

import { BaseDetector } from '../../engine';
import type { BehaviorDetection } from '../../../types';
import { elementToMapping } from '../../engine/element-mapper';

export class FrameworkDetector extends BaseDetector {
    name = 'FrameworkDetector';

    detect(): BehaviorDetection[] {
        const results: BehaviorDetection[] = [];
        let idCounter = 0;

        // =========================================================================
        // REACT
        // =========================================================================
        const react = this.detectReact();
        if (react) {
            results.push({
                id: `framework-react-${++idCounter}`,
                behaviorType: 'framework',
                name: `React ${react.version || ''}`.trim(),
                description: react.isStrictMode ? 'React with StrictMode enabled' : 'React library detected',
                confidence: react.confidence,
                element: elementToMapping(document.getElementById('root') || document.body),
                attribution: {
                    technology: 'React',
                    confidence: react.confidence,
                },
                evidence: react,
            });
        }

        // =========================================================================
        // NEXT.JS
        // =========================================================================
        const nextjs = this.detectNextJS();
        if (nextjs) {
            results.push({
                id: `framework-nextjs-${++idCounter}`,
                behaviorType: 'framework',
                name: `Next.js ${nextjs.version || ''}`.trim(),
                description: nextjs.appRouter ? 'Next.js with App Router' : 'Next.js with Pages Router',
                confidence: nextjs.confidence,
                element: elementToMapping(document.getElementById('__next') || document.body),
                attribution: {
                    technology: 'Next.js',
                    module: nextjs.appRouter ? 'App Router' : 'Pages Router',
                    confidence: nextjs.confidence,
                },
                evidence: nextjs,
            });
        }

        // =========================================================================
        // VUE
        // =========================================================================
        const vue = this.detectVue();
        if (vue) {
            results.push({
                id: `framework-vue-${++idCounter}`,
                behaviorType: 'framework',
                name: `Vue.js ${vue.version || ''}`.trim(),
                description: vue.version?.startsWith('3') ? 'Vue 3 (Composition API)' : 'Vue.js detected',
                confidence: vue.confidence,
                element: elementToMapping(document.getElementById('app') || document.body),
                attribution: {
                    technology: 'Vue.js',
                    confidence: vue.confidence,
                },
                evidence: vue,
            });
        }

        // =========================================================================
        // NUXT
        // =========================================================================
        const nuxt = this.detectNuxt();
        if (nuxt) {
            results.push({
                id: `framework-nuxt-${++idCounter}`,
                behaviorType: 'framework',
                name: `Nuxt ${nuxt.version || ''}`.trim(),
                description: 'Nuxt.js meta-framework',
                confidence: nuxt.confidence,
                element: elementToMapping(document.getElementById('__nuxt') || document.body),
                attribution: {
                    technology: 'Nuxt.js',
                    confidence: nuxt.confidence,
                },
                evidence: nuxt,
            });
        }

        // =========================================================================
        // SVELTE
        // =========================================================================
        const svelte = this.detectSvelte();
        if (svelte) {
            results.push({
                id: `framework-svelte-${++idCounter}`,
                behaviorType: 'framework',
                name: 'Svelte',
                description: svelte.isSvelteKit ? 'SvelteKit meta-framework' : 'Svelte framework',
                confidence: svelte.confidence,
                element: elementToMapping(document.body),
                attribution: {
                    technology: svelte.isSvelteKit ? 'SvelteKit' : 'Svelte',
                    confidence: svelte.confidence,
                },
                evidence: svelte,
            });
        }

        // =========================================================================
        // ANGULAR
        // =========================================================================
        const angular = this.detectAngular();
        if (angular) {
            results.push({
                id: `framework-angular-${++idCounter}`,
                behaviorType: 'framework',
                name: `Angular ${angular.version || ''}`.trim(),
                description: 'Angular framework',
                confidence: angular.confidence,
                element: elementToMapping(document.querySelector('[ng-version]') || document.body),
                attribution: {
                    technology: 'Angular',
                    confidence: angular.confidence,
                },
                evidence: angular,
            });
        }

        // =========================================================================
        // ASTRO
        // =========================================================================
        const astro = this.detectAstro();
        if (astro) {
            results.push({
                id: `framework-astro-${++idCounter}`,
                behaviorType: 'framework',
                name: 'Astro',
                description: 'Astro static site generator',
                confidence: astro.confidence,
                element: elementToMapping(document.body),
                attribution: {
                    technology: 'Astro',
                    confidence: astro.confidence,
                },
                evidence: astro,
            });
        }

        // =========================================================================
        // SOLID
        // =========================================================================
        const solid = this.detectSolid();
        if (solid) {
            results.push({
                id: `framework-solid-${++idCounter}`,
                behaviorType: 'framework',
                name: 'SolidJS',
                description: 'SolidJS reactive framework',
                confidence: solid.confidence,
                element: elementToMapping(document.body),
                attribution: {
                    technology: 'SolidJS',
                    confidence: solid.confidence,
                },
                evidence: solid,
            });
        }

        // =========================================================================
        // QWIK
        // =========================================================================
        const qwik = this.detectQwik();
        if (qwik) {
            results.push({
                id: `framework-qwik-${++idCounter}`,
                behaviorType: 'framework',
                name: 'Qwik',
                description: 'Qwik resumable framework',
                confidence: qwik.confidence,
                element: elementToMapping(document.body),
                attribution: {
                    technology: 'Qwik',
                    confidence: qwik.confidence,
                },
                evidence: qwik,
            });
        }

        return results;
    }

    // ===========================================================================
    // DETECTION METHODS
    // ===========================================================================

    private detectReact(): { confidence: number; version?: string; isStrictMode?: boolean } | null {
        const win = window as unknown as Record<string, unknown>;

        // Check for React global
        if (win.React) {
            const React = win.React as { version?: string };
            return {
                confidence: 0.98,
                version: React.version,
                isStrictMode: !!document.querySelector('[data-reactroot]'),
            };
        }

        // Check for React DevTools hook
        if (win.__REACT_DEVTOOLS_GLOBAL_HOOK__) {
            return { confidence: 0.9, isStrictMode: false };
        }

        // Check for React markers
        if (document.querySelector('[data-reactroot], [data-reactid]')) {
            return { confidence: 0.85 };
        }

        return null;
    }

    private detectNextJS(): { confidence: number; version?: string; appRouter?: boolean } | null {
        const win = window as unknown as Record<string, unknown>;

        if (win.__NEXT_DATA__) {
            const nextData = win.__NEXT_DATA__ as { buildId?: string; nextExport?: boolean };
            return {
                confidence: 0.98,
                appRouter: !nextData.nextExport && !!document.querySelector('script[src*="/_next/static/chunks/app/"]'),
            };
        }

        if (document.getElementById('__next')) {
            return { confidence: 0.85, appRouter: false };
        }

        // Check for Next.js script patterns
        const scripts = Array.from(document.querySelectorAll('script[src]'));
        if (scripts.some(s => (s as HTMLScriptElement).src.includes('/_next/'))) {
            return { confidence: 0.8 };
        }

        return null;
    }

    private detectVue(): { confidence: number; version?: string } | null {
        const win = window as unknown as Record<string, unknown>;

        if (win.Vue) {
            const Vue = win.Vue as { version?: string };
            return { confidence: 0.98, version: Vue.version };
        }

        if (win.__VUE__) {
            return { confidence: 0.95 };
        }

        // Check for Vue 3 markers
        if (document.querySelector('[data-v-]') || document.querySelector('.__vue-root')) {
            return { confidence: 0.8 };
        }

        return null;
    }

    private detectNuxt(): { confidence: number; version?: string } | null {
        const win = window as unknown as Record<string, unknown>;

        if (win.__NUXT__) {
            return { confidence: 0.98 };
        }

        if (document.getElementById('__nuxt')) {
            return { confidence: 0.9 };
        }

        return null;
    }

    private detectSvelte(): { confidence: number; isSvelteKit?: boolean } | null {
        const win = window as unknown as Record<string, unknown>;

        // SvelteKit
        if (win.__sveltekit_1mj7b6l || document.querySelector('script[data-sveltekit-hydrate]')) {
            return { confidence: 0.95, isSvelteKit: true };
        }

        // Svelte class markers
        if (document.querySelector('[class*="svelte-"]')) {
            return { confidence: 0.75, isSvelteKit: false };
        }

        return null;
    }

    private detectAngular(): { confidence: number; version?: string } | null {
        const win = window as unknown as Record<string, unknown>;

        // Angular version attribute
        const ngVersion = document.querySelector('[ng-version]');
        if (ngVersion) {
            return {
                confidence: 0.98,
                version: ngVersion.getAttribute('ng-version') || undefined,
            };
        }

        // AngularJS (legacy)
        if (win.angular) {
            const angular = win.angular as { version?: { full?: string } };
            return { confidence: 0.95, version: angular.version?.full };
        }

        // Angular markers
        if (document.querySelector('.ng-binding, [ng-app]')) {
            return { confidence: 0.8 };
        }

        return null;
    }

    private detectAstro(): { confidence: number } | null {
        if (document.querySelector('[data-astro-cid]') || document.querySelector('astro-island')) {
            return { confidence: 0.95 };
        }
        return null;
    }

    private detectSolid(): { confidence: number } | null {
        const win = window as unknown as Record<string, unknown>;
        if (win._$HY || document.querySelector('[data-hk]')) {
            return { confidence: 0.85 };
        }
        return null;
    }

    private detectQwik(): { confidence: number } | null {
        if (document.querySelector('[q\\:container]') || document.querySelector('script[type="qwik/json"]')) {
            return { confidence: 0.95 };
        }
        return null;
    }
}
