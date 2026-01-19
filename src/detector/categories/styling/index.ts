// Motion Detective V2 - Styling Detector
// Detects Tailwind, Bootstrap, MUI, Chakra, Styled Components, Emotion, etc.

import { BaseDetector } from '../../engine';
import type { BehaviorDetection } from '../../../types';
import { elementToMapping } from '../../engine/element-mapper';

export class StylingDetector extends BaseDetector {
    name = 'StylingDetector';

    detect(): BehaviorDetection[] {
        const results: BehaviorDetection[] = [];
        let idCounter = 0;

        // =========================================================================
        // TAILWIND CSS
        // =========================================================================
        const tailwind = this.detectTailwind();
        if (tailwind) {
            results.push({
                id: `styling-tailwind-${++idCounter}`,
                behaviorType: 'styling',
                name: 'Tailwind CSS',
                description: tailwind.hasJIT ? 'Tailwind CSS with JIT mode' : 'Tailwind CSS utility classes',
                confidence: tailwind.confidence,
                element: elementToMapping(document.body),
                attribution: {
                    technology: 'Tailwind CSS',
                    confidence: tailwind.confidence,
                },
                evidence: tailwind,
            });
        }

        // =========================================================================
        // BOOTSTRAP
        // =========================================================================
        const bootstrap = this.detectBootstrap();
        if (bootstrap) {
            results.push({
                id: `styling-bootstrap-${++idCounter}`,
                behaviorType: 'styling',
                name: `Bootstrap ${bootstrap.version || ''}`.trim(),
                description: 'Bootstrap CSS framework',
                confidence: bootstrap.confidence,
                element: elementToMapping(document.body),
                attribution: {
                    technology: 'Bootstrap',
                    confidence: bootstrap.confidence,
                },
                evidence: bootstrap,
            });
        }

        // =========================================================================
        // MATERIAL UI (MUI)
        // =========================================================================
        const mui = this.detectMUI();
        if (mui) {
            results.push({
                id: `styling-mui-${++idCounter}`,
                behaviorType: 'styling',
                name: 'Material UI (MUI)',
                description: 'MUI component library',
                confidence: mui.confidence,
                element: elementToMapping(document.body),
                attribution: {
                    technology: 'Material UI',
                    confidence: mui.confidence,
                },
                evidence: mui,
            });
        }

        // =========================================================================
        // CHAKRA UI
        // =========================================================================
        const chakra = this.detectChakra();
        if (chakra) {
            results.push({
                id: `styling-chakra-${++idCounter}`,
                behaviorType: 'styling',
                name: 'Chakra UI',
                description: 'Chakra UI component library',
                confidence: chakra.confidence,
                element: elementToMapping(document.body),
                attribution: {
                    technology: 'Chakra UI',
                    confidence: chakra.confidence,
                },
                evidence: chakra,
            });
        }

        // =========================================================================
        // STYLED COMPONENTS
        // =========================================================================
        const styled = this.detectStyledComponents();
        if (styled) {
            results.push({
                id: `styling-styled-${++idCounter}`,
                behaviorType: 'styling',
                name: 'Styled Components',
                description: `CSS-in-JS with ${styled.styleTagCount} style tags`,
                confidence: styled.confidence,
                element: elementToMapping(document.body),
                attribution: {
                    technology: 'Styled Components',
                    confidence: styled.confidence,
                },
                evidence: styled,
            });
        }

        // =========================================================================
        // EMOTION
        // =========================================================================
        const emotion = this.detectEmotion();
        if (emotion) {
            results.push({
                id: `styling-emotion-${++idCounter}`,
                behaviorType: 'styling',
                name: 'Emotion',
                description: 'Emotion CSS-in-JS library',
                confidence: emotion.confidence,
                element: elementToMapping(document.body),
                attribution: {
                    technology: 'Emotion',
                    confidence: emotion.confidence,
                },
                evidence: emotion,
            });
        }

        // =========================================================================
        // RADIX UI / SHADCN
        // =========================================================================
        const radix = this.detectRadix();
        if (radix) {
            results.push({
                id: `styling-radix-${++idCounter}`,
                behaviorType: 'styling',
                name: 'Radix UI / shadcn',
                description: 'Radix primitives detected',
                confidence: radix.confidence,
                element: elementToMapping(document.body),
                attribution: {
                    technology: 'Radix UI',
                    confidence: radix.confidence,
                },
                evidence: radix,
            });
        }

        // =========================================================================
        // ANT DESIGN
        // =========================================================================
        const antd = this.detectAntDesign();
        if (antd) {
            results.push({
                id: `styling-antd-${++idCounter}`,
                behaviorType: 'styling',
                name: 'Ant Design',
                description: 'Ant Design component library',
                confidence: antd.confidence,
                element: elementToMapping(document.body),
                attribution: {
                    technology: 'Ant Design',
                    confidence: antd.confidence,
                },
                evidence: antd,
            });
        }

        // =========================================================================
        // SASS/SCSS
        // =========================================================================
        const sass = this.detectSass();
        if (sass) {
            results.push({
                id: `styling-sass-${++idCounter}`,
                behaviorType: 'styling',
                name: 'Sass/SCSS',
                description: 'Sass preprocessor patterns detected',
                confidence: sass.confidence,
                element: elementToMapping(document.body),
                attribution: {
                    technology: 'Sass',
                    confidence: sass.confidence,
                },
                evidence: sass,
            });
        }

        return results;
    }

    // ===========================================================================
    // DETECTION METHODS
    // ===========================================================================

    private detectTailwind(): { confidence: number; hasJIT?: boolean; hasDarkMode?: boolean } | null {
        const allClasses = this.getAllClasses();

        // Tailwind-specific patterns
        const tailwindPatterns = [
            /^(p|m|w|h|max-w|min-w|max-h|min-h)-\d+$/,
            /^(text|bg|border)-(gray|red|blue|green|yellow|purple|pink|indigo)-\d{2,3}$/,
            /^(flex|grid|hidden|block|inline)$/,
            /^(hover|focus|active|dark):/,
            /^-?(translate|rotate|scale)-/,
            /^\[.+\]$/, // Arbitrary values like w-[100px]
        ];

        let tailwindClassCount = 0;
        for (const cls of allClasses) {
            if (tailwindPatterns.some(p => p.test(cls))) {
                tailwindClassCount++;
            }
        }

        if (tailwindClassCount >= 10) {
            const hasJIT = allClasses.some(c => /^\[.+\]$/.test(c));
            const hasDarkMode = allClasses.some(c => c.startsWith('dark:'));
            return {
                confidence: Math.min(0.95, 0.6 + tailwindClassCount * 0.01),
                hasJIT,
                hasDarkMode,
            };
        }

        return null;
    }

    private detectBootstrap(): { confidence: number; version?: string } | null {
        const win = window as unknown as Record<string, unknown>;

        if (win.bootstrap) {
            return { confidence: 0.98 };
        }

        const allClasses = this.getAllClasses();
        const bootstrapClasses = ['container', 'row', 'col', 'btn', 'card', 'navbar', 'modal'];
        const matches = bootstrapClasses.filter(c => allClasses.includes(c));

        if (matches.length >= 3) {
            return { confidence: 0.75 };
        }

        return null;
    }

    private detectMUI(): { confidence: number } | null {
        const allClasses = this.getAllClasses();
        const muiClasses = allClasses.filter(c => c.startsWith('Mui') || c.startsWith('css-'));

        if (muiClasses.length >= 5) {
            return { confidence: 0.9 };
        }

        return null;
    }

    private detectChakra(): { confidence: number } | null {
        if (document.querySelector('[data-chakra-component]')) {
            return { confidence: 0.95 };
        }

        const allClasses = this.getAllClasses();
        const chakraClasses = allClasses.filter(c => c.startsWith('chakra-'));

        if (chakraClasses.length >= 3) {
            return { confidence: 0.85 };
        }

        return null;
    }

    private detectStyledComponents(): { confidence: number; styleTagCount: number } | null {
        const styleTags = document.querySelectorAll('style[data-styled], style[data-styled-components]');

        if (styleTags.length > 0) {
            return { confidence: 0.98, styleTagCount: styleTags.length };
        }

        // Check for sc- class prefixes (styled-components generated)
        const allClasses = this.getAllClasses();
        const scClasses = allClasses.filter(c => /^sc-[a-zA-Z]/.test(c));

        if (scClasses.length >= 5) {
            return { confidence: 0.85, styleTagCount: 0 };
        }

        return null;
    }

    private detectEmotion(): { confidence: number } | null {
        if (document.querySelector('style[data-emotion]')) {
            return { confidence: 0.98 };
        }

        // Check for css- class prefixes (Emotion generated)
        const allClasses = this.getAllClasses();
        const emotionClasses = allClasses.filter(c => /^css-[a-z0-9]+$/.test(c));

        if (emotionClasses.length >= 10) {
            return { confidence: 0.8 };
        }

        return null;
    }

    private detectRadix(): { confidence: number } | null {
        if (document.querySelector('[data-radix-collection-item], [data-radix-popper-content-wrapper]')) {
            return { confidence: 0.95 };
        }

        const allClasses = this.getAllClasses();
        if (allClasses.some(c => c.includes('radix'))) {
            return { confidence: 0.8 };
        }

        return null;
    }

    private detectAntDesign(): { confidence: number } | null {
        const allClasses = this.getAllClasses();
        const antdClasses = allClasses.filter(c => c.startsWith('ant-'));

        if (antdClasses.length >= 5) {
            return { confidence: 0.9 };
        }

        return null;
    }

    private detectSass(): { confidence: number } | null {
        // Check for common Sass/BEM naming conventions
        const allClasses = this.getAllClasses();
        const bemPatterns = allClasses.filter(c => /^[a-z]+-[a-z]+(__[a-z]+)?(--[a-z]+)?$/.test(c));

        if (bemPatterns.length >= 10) {
            return { confidence: 0.6 };
        }

        return null;
    }

    private getAllClasses(): string[] {
        const allClasses = new Set<string>();
        const elements = document.querySelectorAll('*');

        for (let i = 0; i < Math.min(elements.length, 500); i++) {
            const el = elements[i];
            if (el.className && typeof el.className === 'string') {
                el.className.split(/\s+/).forEach(c => allClasses.add(c));
            }
        }

        return Array.from(allClasses);
    }
}
