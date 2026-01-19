// Motion Detective V2 - Content Script
// Runs in ISOLATED world. Injects detector, relays messages, handles highlighting.

import type { DetectionResult, Message } from '../types';

// =============================================================================
// INJECTION
// =============================================================================

const injectDetector = (): void => {
    const script = document.createElement('script');
    script.src = chrome.runtime.getURL('assets/detector.js');
    script.onload = function () {
        (this as HTMLScriptElement).remove();
    };
    script.onerror = () => {
        console.error('[Motion Detective] Failed to inject detector script.');
    };
    (document.head || document.documentElement).appendChild(script);
};

// =============================================================================
// MESSAGE RELAY (Main World -> Popup)
// =============================================================================

window.addEventListener('message', (event) => {
    // Only accept messages from the same window
    if (event.source !== window || !event.data?.type) return;

    // V2 Result
    if (event.data.type === 'MOTION_DETECTIVE_V2_RESULT') {
        const payload = event.data.payload as DetectionResult;

        chrome.runtime.sendMessage({
            type: 'SCAN_RESULT',
            payload: payload,
        } as Message);
    }
});

// =============================================================================
// MESSAGE HANDLER (Popup -> Content Script)
// =============================================================================

chrome.runtime.onMessage.addListener((message: Message, _sender, sendResponse) => {
    if (message.type === 'SCAN_REQUEST') {
        // Re-inject the detector to perform a fresh scan
        injectDetector();
        sendResponse({ success: true });
    }

    if (message.type === 'HIGHLIGHT_ELEMENT') {
        const selector = (message.payload as { selector: string })?.selector;
        if (selector) {
            highlightElement(selector);
        }
        sendResponse({ success: true });
    }

    if (message.type === 'CLEAR_HIGHLIGHTS') {
        clearHighlights();
        sendResponse({ success: true });
    }

    return true; // Keep channel open for async response
});

// =============================================================================
// ELEMENT HIGHLIGHTING
// =============================================================================

const HIGHLIGHT_CLASS = 'motion-detective-highlight';

function highlightElement(selector: string): void {
    clearHighlights();

    try {
        const element = document.querySelector(selector);
        if (!element) return;

        const rect = element.getBoundingClientRect();

        const overlay = document.createElement('div');
        overlay.className = HIGHLIGHT_CLASS;
        overlay.style.cssText = `
      position: fixed;
      top: ${rect.top}px;
      left: ${rect.left}px;
      width: ${rect.width}px;
      height: ${rect.height}px;
      border: 2px solid #22c55e;
      background: rgba(34, 197, 94, 0.15);
      pointer-events: none;
      z-index: 2147483647;
      box-shadow: 0 0 12px rgba(34, 197, 94, 0.4);
      transition: opacity 0.2s ease;
    `;

        document.body.appendChild(overlay);
    } catch (e) {
        console.warn('[Motion Detective] Highlight failed:', e);
    }
}

function clearHighlights(): void {
    document.querySelectorAll(`.${HIGHLIGHT_CLASS}`).forEach((el) => el.remove());
}

// =============================================================================
// INITIAL INJECTION
// =============================================================================

injectDetector();
