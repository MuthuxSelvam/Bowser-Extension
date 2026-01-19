// Motion Detective V2 - CMS Detector
// Detects WordPress, Contentful, Sanity, Strapi, Shopify, Webflow

import { BaseDetector } from '../../engine';
import type { BehaviorDetection } from '../../../types';
import { elementToMapping } from '../../engine/element-mapper';

export class CMSDetector extends BaseDetector {
    name = 'CMSDetector';

    detect(): BehaviorDetection[] {
        const results: BehaviorDetection[] = [];
        let idCounter = 0;

        // WordPress
        const wordpress = this.detectWordPress();
        if (wordpress) {
            results.push({
                id: `cms-wordpress-${++idCounter}`,
                behaviorType: 'cms',
                name: 'WordPress',
                description: wordpress.theme ? `WordPress (${wordpress.theme} theme)` : 'WordPress CMS',
                confidence: wordpress.confidence,
                element: elementToMapping(document.body),
                attribution: { technology: 'WordPress', confidence: wordpress.confidence },
                evidence: wordpress,
            });
        }

        // Shopify
        const shopify = this.detectShopify();
        if (shopify) {
            results.push({
                id: `cms-shopify-${++idCounter}`,
                behaviorType: 'cms',
                name: 'Shopify',
                description: 'Shopify e-commerce',
                confidence: shopify.confidence,
                element: elementToMapping(document.body),
                attribution: { technology: 'Shopify', confidence: shopify.confidence },
                evidence: shopify,
            });
        }

        // Webflow
        const webflow = this.detectWebflow();
        if (webflow) {
            results.push({
                id: `cms-webflow-${++idCounter}`,
                behaviorType: 'cms',
                name: 'Webflow',
                description: 'Webflow site',
                confidence: webflow.confidence,
                element: elementToMapping(document.body),
                attribution: { technology: 'Webflow', confidence: webflow.confidence },
                evidence: webflow,
            });
        }

        // Wix
        const wix = this.detectWix();
        if (wix) {
            results.push({
                id: `cms-wix-${++idCounter}`,
                behaviorType: 'cms',
                name: 'Wix',
                description: 'Wix website builder',
                confidence: wix.confidence,
                element: elementToMapping(document.body),
                attribution: { technology: 'Wix', confidence: wix.confidence },
                evidence: wix,
            });
        }

        // Squarespace
        const squarespace = this.detectSquarespace();
        if (squarespace) {
            results.push({
                id: `cms-squarespace-${++idCounter}`,
                behaviorType: 'cms',
                name: 'Squarespace',
                description: 'Squarespace site',
                confidence: squarespace.confidence,
                element: elementToMapping(document.body),
                attribution: { technology: 'Squarespace', confidence: squarespace.confidence },
                evidence: squarespace,
            });
        }

        // Contentful
        const contentful = this.detectContentful();
        if (contentful) {
            results.push({
                id: `cms-contentful-${++idCounter}`,
                behaviorType: 'cms',
                name: 'Contentful',
                description: 'Contentful headless CMS',
                confidence: contentful.confidence,
                element: elementToMapping(document.body),
                attribution: { technology: 'Contentful', confidence: contentful.confidence },
                evidence: contentful,
            });
        }

        return results;
    }

    private detectWordPress(): { confidence: number; theme?: string } | null {
        const wpContent = document.querySelector('link[href*="/wp-content/"], script[src*="/wp-content/"]');
        if (wpContent) {
            const href = (wpContent as HTMLLinkElement).href || (wpContent as HTMLScriptElement).src;
            const themeMatch = href.match(/\/themes\/([^/]+)\//);
            return { confidence: 0.95, theme: themeMatch?.[1] };
        }

        const wpMeta = document.querySelector('meta[name="generator"][content*="WordPress"]');
        if (wpMeta) return { confidence: 0.98 };

        return null;
    }

    private detectShopify(): { confidence: number } | null {
        const win = window as unknown as Record<string, unknown>;
        if (win.Shopify) return { confidence: 0.98 };

        if (document.querySelector('link[href*="cdn.shopify.com"]')) return { confidence: 0.95 };

        return null;
    }

    private detectWebflow(): { confidence: number } | null {
        const webflowMeta = document.querySelector('meta[content*="Webflow"]');
        if (webflowMeta) return { confidence: 0.98 };

        if (document.querySelector('html[data-wf-site]')) return { confidence: 0.98 };

        const win = window as unknown as Record<string, unknown>;
        if (win.Webflow) return { confidence: 0.95 };

        return null;
    }

    private detectWix(): { confidence: number } | null {
        const wixMeta = document.querySelector('meta[name="generator"][content*="Wix"]');
        if (wixMeta) return { confidence: 0.98 };

        if (document.querySelector('link[href*="static.parastorage.com"]')) return { confidence: 0.9 };

        return null;
    }

    private detectSquarespace(): { confidence: number } | null {
        const squarespaceMeta = document.querySelector('meta[name="generator"][content*="Squarespace"]');
        if (squarespaceMeta) return { confidence: 0.98 };

        if (document.querySelector('link[href*="static1.squarespace.com"]')) return { confidence: 0.95 };

        return null;
    }

    private detectContentful(): { confidence: number } | null {
        // Contentful is harder to detect as it's headless
        // Check for specific CDN patterns
        if (document.querySelector('img[src*="images.ctfassets.net"]')) return { confidence: 0.85 };
        return null;
    }
}
