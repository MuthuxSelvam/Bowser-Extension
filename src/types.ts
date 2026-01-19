// Motion Detective V2 - Core Type Definitions (FROZEN CONTRACT)
// Do not modify these interfaces without a migration plan.

// =============================================================================
// ELEMENT MAPPING
// =============================================================================

export interface ElementMapping {
    selector: string;
    tagName: string;
    id?: string;
    classes: string[];
    rect: {
        x: number;
        y: number;
        width: number;
        height: number;
    };
    visible: boolean;
}

// =============================================================================
// ATTRIBUTION (Probabilistic)
// =============================================================================

export interface Attribution {
    technology: string;    // e.g., "GSAP ScrollTrigger"
    module?: string;       // e.g., "ScrollTrigger"
    confidence: number;    // 0.0 to 1.0 — NEVER an absolute claim
}

// =============================================================================
// BEHAVIOR DETECTION
// =============================================================================

export type BehaviorType =
    | 'scroll'      // Scroll effects, pinning, parallax
    | 'motion'      // Animation, transitions, springs
    | '3d'          // WebGL, Three.js, Spline
    | 'layout'      // Layout animations, FLIP
    | 'framework'   // React, Vue, Svelte, etc.
    | 'styling'     // Tailwind, Bootstrap, CSS-in-JS
    | 'state'       // Redux, Zustand, etc.
    | 'analytics'   // GA, Segment, Hotjar
    | 'fonts'       // Google Fonts, Adobe, Variable
    | 'icons'       // Heroicons, Lucide, FA
    | 'media'       // Lottie, Rive, Video
    | 'cms'         // Contentful, WordPress
    | 'build'       // Vite, Webpack
    | 'performance' // Partytown, Workbox
    | 'accessibility'; // ARIA, Focus management

export interface BehaviorDetection {
    id: string;
    behaviorType: BehaviorType;
    name: string;                     // e.g., "Pinned Scroll Section"
    description: string;
    confidence: number;               // 0.0 to 1.0
    element: ElementMapping;
    attribution?: Attribution;        // Probabilistic, not guaranteed
    evidence: Record<string, unknown>;
}

// =============================================================================
// DETECTION RESULT (Main Payload)
// =============================================================================

export interface DetectionResult {
    url: string;
    timestamp: number;
    scanDuration: number;
    behaviors: BehaviorDetection[];
    errors: string[];
}

// =============================================================================
// MESSAGE PROTOCOL (Content Script <-> Popup)
// =============================================================================

export type MessageType =
    | 'SCAN_REQUEST'
    | 'SCAN_RESULT'
    | 'HIGHLIGHT_ELEMENT'
    | 'CLEAR_HIGHLIGHTS';

export interface Message {
    type: MessageType;
    payload?: DetectionResult | { selector: string };
}

// =============================================================================
// PERFORMANCE BUDGET CONSTANTS
// =============================================================================

export const PERF_MAX_ELEMENTS = 500;
export const PERF_MAX_SCAN_TIME_MS = 16;
