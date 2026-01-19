// Motion Detective V2 - Media Detector
// Detects Lottie, Rive, Video.js, Plyr, custom video players

import { BaseDetector } from '../../engine';
import type { BehaviorDetection } from '../../../types';
import { elementToMapping } from '../../engine/element-mapper';

export class MediaDetector extends BaseDetector {
    name = 'MediaDetector';

    detect(): BehaviorDetection[] {
        const results: BehaviorDetection[] = [];
        let idCounter = 0;

        // Lottie
        const lottie = this.detectLottie();
        if (lottie) {
            results.push({
                id: `media-lottie-${++idCounter}`,
                behaviorType: 'media',
                name: 'Lottie Animations',
                description: `${lottie.count} Lottie player(s)`,
                confidence: lottie.confidence,
                element: elementToMapping(lottie.elements[0]),
                attribution: { technology: 'Lottie', confidence: lottie.confidence },
                evidence: lottie,
            });
        }

        // Rive
        const rive = this.detectRive();
        if (rive) {
            results.push({
                id: `media-rive-${++idCounter}`,
                behaviorType: 'media',
                name: 'Rive Animations',
                description: 'Rive interactive animations',
                confidence: rive.confidence,
                element: elementToMapping(document.body),
                attribution: { technology: 'Rive', confidence: rive.confidence },
                evidence: rive,
            });
        }

        // Video.js
        const videojs = this.detectVideoJS();
        if (videojs) {
            results.push({
                id: `media-videojs-${++idCounter}`,
                behaviorType: 'media',
                name: 'Video.js',
                description: `${videojs.count} Video.js player(s)`,
                confidence: videojs.confidence,
                element: elementToMapping(videojs.elements[0]),
                attribution: { technology: 'Video.js', confidence: videojs.confidence },
                evidence: videojs,
            });
        }

        // Plyr
        const plyr = this.detectPlyr();
        if (plyr) {
            results.push({
                id: `media-plyr-${++idCounter}`,
                behaviorType: 'media',
                name: 'Plyr',
                description: 'Plyr media player',
                confidence: plyr.confidence,
                element: elementToMapping(document.body),
                attribution: { technology: 'Plyr', confidence: plyr.confidence },
                evidence: plyr,
            });
        }

        // YouTube Embeds
        const youtube = this.detectYouTube();
        if (youtube) {
            results.push({
                id: `media-youtube-${++idCounter}`,
                behaviorType: 'media',
                name: 'YouTube Embeds',
                description: `${youtube.count} YouTube video(s)`,
                confidence: youtube.confidence,
                element: elementToMapping(youtube.elements[0]),
                attribution: { technology: 'YouTube', confidence: youtube.confidence },
                evidence: youtube,
            });
        }

        // Vimeo Embeds
        const vimeo = this.detectVimeo();
        if (vimeo) {
            results.push({
                id: `media-vimeo-${++idCounter}`,
                behaviorType: 'media',
                name: 'Vimeo Embeds',
                description: `${vimeo.count} Vimeo video(s)`,
                confidence: vimeo.confidence,
                element: elementToMapping(vimeo.elements[0]),
                attribution: { technology: 'Vimeo', confidence: vimeo.confidence },
                evidence: vimeo,
            });
        }

        return results;
    }

    private detectLottie(): { confidence: number; count: number; elements: Element[] } | null {
        const win = window as unknown as Record<string, unknown>;
        const players = document.querySelectorAll('lottie-player, dotlottie-player');

        if (players.length > 0) {
            return { confidence: 0.98, count: players.length, elements: Array.from(players) };
        }

        if (win.lottie || win.bodymovin) {
            return { confidence: 0.95, count: 0, elements: [] };
        }

        const lottieContainers = document.querySelectorAll('[data-lottie], .lottie');
        if (lottieContainers.length > 0) {
            return { confidence: 0.85, count: lottieContainers.length, elements: Array.from(lottieContainers) };
        }

        return null;
    }

    private detectRive(): { confidence: number } | null {
        const win = window as unknown as Record<string, unknown>;
        if (win.rive || win.Rive) return { confidence: 0.98 };

        const riveCanvas = document.querySelector('canvas[data-rive]');
        if (riveCanvas) return { confidence: 0.9 };

        return null;
    }

    private detectVideoJS(): { confidence: number; count: number; elements: Element[] } | null {
        const win = window as unknown as Record<string, unknown>;
        const players = document.querySelectorAll('.video-js');

        if (players.length > 0 || win.videojs) {
            return { confidence: 0.98, count: players.length, elements: Array.from(players) };
        }

        return null;
    }

    private detectPlyr(): { confidence: number } | null {
        const win = window as unknown as Record<string, unknown>;
        if (win.Plyr) return { confidence: 0.98 };

        const plyrPlayers = document.querySelectorAll('.plyr');
        if (plyrPlayers.length > 0) return { confidence: 0.9 };

        return null;
    }

    private detectYouTube(): { confidence: number; count: number; elements: Element[] } | null {
        const iframes = document.querySelectorAll('iframe[src*="youtube.com/embed"], iframe[src*="youtube-nocookie.com"]');
        if (iframes.length > 0) {
            return { confidence: 0.98, count: iframes.length, elements: Array.from(iframes) };
        }
        return null;
    }

    private detectVimeo(): { confidence: number; count: number; elements: Element[] } | null {
        const iframes = document.querySelectorAll('iframe[src*="player.vimeo.com"]');
        if (iframes.length > 0) {
            return { confidence: 0.98, count: iframes.length, elements: Array.from(iframes) };
        }
        return null;
    }
}
