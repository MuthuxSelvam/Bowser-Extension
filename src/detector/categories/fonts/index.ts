// Motion Detective V2 - Fonts Detector
// Detects Google Fonts, Adobe Fonts, Variable Fonts, Local Fonts

import { BaseDetector } from '../../engine';
import type { BehaviorDetection } from '../../../types';
import { elementToMapping } from '../../engine/element-mapper';

export class FontsDetector extends BaseDetector {
    name = 'FontsDetector';

    detect(): BehaviorDetection[] {
        const results: BehaviorDetection[] = [];
        let idCounter = 0;

        // Google Fonts
        const googleFonts = this.detectGoogleFonts();
        if (googleFonts) {
            results.push({
                id: `fonts-google-${++idCounter}`,
                behaviorType: 'fonts',
                name: 'Google Fonts',
                description: `${googleFonts.families.length} font families loaded`,
                confidence: googleFonts.confidence,
                element: elementToMapping(document.head),
                attribution: { technology: 'Google Fonts', confidence: googleFonts.confidence },
                evidence: { families: googleFonts.families },
            });
        }

        // Adobe Fonts (Typekit)
        const adobeFonts = this.detectAdobeFonts();
        if (adobeFonts) {
            results.push({
                id: `fonts-adobe-${++idCounter}`,
                behaviorType: 'fonts',
                name: 'Adobe Fonts',
                description: 'Adobe Fonts (Typekit) loaded',
                confidence: adobeFonts.confidence,
                element: elementToMapping(document.head),
                attribution: { technology: 'Adobe Fonts', confidence: adobeFonts.confidence },
                evidence: adobeFonts,
            });
        }

        // Variable Fonts
        const variableFonts = this.detectVariableFonts();
        if (variableFonts.length > 0) {
            results.push({
                id: `fonts-variable-${++idCounter}`,
                behaviorType: 'fonts',
                name: 'Variable Fonts',
                description: `${variableFonts.length} variable font(s) in use`,
                confidence: 0.9,
                element: elementToMapping(document.body),
                evidence: { fonts: variableFonts },
            });
        }

        // Font Awesome
        const fontAwesome = this.detectFontAwesome();
        if (fontAwesome) {
            results.push({
                id: `fonts-fa-${++idCounter}`,
                behaviorType: 'icons',
                name: 'Font Awesome',
                description: `Font Awesome ${fontAwesome.version || ''} icons`.trim(),
                confidence: fontAwesome.confidence,
                element: elementToMapping(document.body),
                attribution: { technology: 'Font Awesome', confidence: fontAwesome.confidence },
                evidence: fontAwesome,
            });
        }

        return results;
    }

    private detectGoogleFonts(): { confidence: number; families: string[] } | null {
        const links = document.querySelectorAll('link[href*="fonts.googleapis.com"], link[href*="fonts.gstatic.com"]');
        if (links.length > 0) {
            const families: string[] = [];
            links.forEach(link => {
                const href = (link as HTMLLinkElement).href;
                const match = href.match(/family=([^&]+)/);
                if (match) families.push(...match[1].split('|').map(f => f.split(':')[0]));
            });
            return { confidence: 0.98, families: [...new Set(families)] };
        }
        return null;
    }

    private detectAdobeFonts(): { confidence: number; kitId?: string } | null {
        const typekitLink = document.querySelector('link[href*="use.typekit.net"]');
        if (typekitLink) {
            const href = (typekitLink as HTMLLinkElement).href;
            const kitId = href.match(/use\.typekit\.net\/([^.]+)/)?.[1];
            return { confidence: 0.98, kitId };
        }

        const win = window as unknown as Record<string, unknown>;
        if (win.Typekit) return { confidence: 0.95 };

        return null;
    }

    private detectVariableFonts(): string[] {
        const variableFonts: string[] = [];
        const elements = document.querySelectorAll('*');

        for (let i = 0; i < Math.min(elements.length, 100); i++) {
            const style = getComputedStyle(elements[i]);
            if (style.fontVariationSettings && style.fontVariationSettings !== 'normal') {
                const family = style.fontFamily.split(',')[0].replace(/['"]/g, '').trim();
                if (!variableFonts.includes(family)) variableFonts.push(family);
            }
        }

        return variableFonts;
    }

    private detectFontAwesome(): { confidence: number; version?: string } | null {
        const faLink = document.querySelector('link[href*="fontawesome"], link[href*="font-awesome"]');
        if (faLink) return { confidence: 0.98 };

        const faIcons = document.querySelectorAll('.fa, .fas, .fab, .far, .fal, [class*="fa-"]');
        if (faIcons.length > 0) return { confidence: 0.9 };

        const win = window as unknown as Record<string, unknown>;
        if (win.FontAwesome) return { confidence: 0.98 };

        return null;
    }
}
