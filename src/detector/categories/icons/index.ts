// Motion Detective V2 - Icons Detector
// Detects Heroicons, Lucide, Phosphor, Iconify, Material Icons

import { BaseDetector } from '../../engine';
import type { BehaviorDetection } from '../../../types';
import { elementToMapping } from '../../engine/element-mapper';

export class IconsDetector extends BaseDetector {
    name = 'IconsDetector';

    detect(): BehaviorDetection[] {
        const results: BehaviorDetection[] = [];
        let idCounter = 0;

        // Heroicons
        const heroicons = this.detectHeroicons();
        if (heroicons) {
            results.push({
                id: `icons-hero-${++idCounter}`,
                behaviorType: 'icons',
                name: 'Heroicons',
                description: `${heroicons.count} Heroicon SVGs`,
                confidence: heroicons.confidence,
                element: elementToMapping(document.body),
                attribution: { technology: 'Heroicons', confidence: heroicons.confidence },
                evidence: heroicons,
            });
        }

        // Lucide
        const lucide = this.detectLucide();
        if (lucide) {
            results.push({
                id: `icons-lucide-${++idCounter}`,
                behaviorType: 'icons',
                name: 'Lucide Icons',
                description: `${lucide.count} Lucide icons`,
                confidence: lucide.confidence,
                element: elementToMapping(document.body),
                attribution: { technology: 'Lucide', confidence: lucide.confidence },
                evidence: lucide,
            });
        }

        // Iconify
        const iconify = this.detectIconify();
        if (iconify) {
            results.push({
                id: `icons-iconify-${++idCounter}`,
                behaviorType: 'icons',
                name: 'Iconify',
                description: 'Iconify unified icon framework',
                confidence: iconify.confidence,
                element: elementToMapping(document.body),
                attribution: { technology: 'Iconify', confidence: iconify.confidence },
                evidence: iconify,
            });
        }

        // Material Icons
        const material = this.detectMaterialIcons();
        if (material) {
            results.push({
                id: `icons-material-${++idCounter}`,
                behaviorType: 'icons',
                name: 'Material Icons',
                description: `${material.count} Material icons`,
                confidence: material.confidence,
                element: elementToMapping(document.body),
                attribution: { technology: 'Material Icons', confidence: material.confidence },
                evidence: material,
            });
        }

        // Phosphor
        const phosphor = this.detectPhosphor();
        if (phosphor) {
            results.push({
                id: `icons-phosphor-${++idCounter}`,
                behaviorType: 'icons',
                name: 'Phosphor Icons',
                description: 'Phosphor icon library',
                confidence: phosphor.confidence,
                element: elementToMapping(document.body),
                attribution: { technology: 'Phosphor', confidence: phosphor.confidence },
                evidence: phosphor,
            });
        }

        // Feather Icons
        const feather = this.detectFeatherIcons();
        if (feather) {
            results.push({
                id: `icons-feather-${++idCounter}`,
                behaviorType: 'icons',
                name: 'Feather Icons',
                description: `${feather.count} Feather icons`,
                confidence: feather.confidence,
                element: elementToMapping(document.body),
                attribution: { technology: 'Feather Icons', confidence: feather.confidence },
                evidence: feather,
            });
        }

        return results;
    }

    private detectHeroicons(): { confidence: number; count: number } | null {
        const svgs = document.querySelectorAll('svg[class*="heroicon"], svg[data-slot]');
        if (svgs.length > 0) return { confidence: 0.9, count: svgs.length };
        return null;
    }

    private detectLucide(): { confidence: number; count: number } | null {
        const win = window as unknown as Record<string, unknown>;
        if (win.lucide) return { confidence: 0.98, count: 0 };

        const lucideIcons = document.querySelectorAll('[class*="lucide-"], svg.lucide');
        if (lucideIcons.length > 0) return { confidence: 0.85, count: lucideIcons.length };

        return null;
    }

    private detectIconify(): { confidence: number } | null {
        const win = window as unknown as Record<string, unknown>;
        if (win.Iconify) return { confidence: 0.98 };

        const iconifyIcons = document.querySelectorAll('iconify-icon, [data-icon]');
        if (iconifyIcons.length > 0) return { confidence: 0.9 };

        return null;
    }

    private detectMaterialIcons(): { confidence: number; count: number } | null {
        const materialIcons = document.querySelectorAll('.material-icons, .material-icons-outlined, .material-symbols-outlined');
        if (materialIcons.length > 0) return { confidence: 0.95, count: materialIcons.length };

        const materialLink = document.querySelector('link[href*="fonts.googleapis.com"][href*="Material"]');
        if (materialLink) return { confidence: 0.9, count: 0 };

        return null;
    }

    private detectPhosphor(): { confidence: number } | null {
        const phosphorIcons = document.querySelectorAll('[class*="ph-"], svg.phosphor');
        if (phosphorIcons.length > 0) return { confidence: 0.85 };
        return null;
    }

    private detectFeatherIcons(): { confidence: number; count: number } | null {
        const win = window as unknown as Record<string, unknown>;
        if (win.feather) return { confidence: 0.98, count: 0 };

        const featherIcons = document.querySelectorAll('[data-feather], .feather');
        if (featherIcons.length > 0) return { confidence: 0.85, count: featherIcons.length };

        return null;
    }
}
