// Motion Detective V2 - Element Mapper
// Converts DOM elements into serializable ElementMapping objects.

import type { ElementMapping } from '../../types';
import { PERF_MAX_ELEMENTS } from '../../types';

/**
 * Generates a CSS selector for a given element.
 * Prioritizes ID, then class-based, then structural selectors.
 */
export function generateSelector(element: Element): string {
    if (element.id) {
        return `#${element.id}`;
    }

    const parts: string[] = [];
    let current: Element | null = element;

    while (current && current !== document.body && parts.length < 5) {
        let selector = current.tagName.toLowerCase();

        if (current.id) {
            parts.unshift(`#${current.id}`);
            break;
        }

        if (current.className && typeof current.className === 'string') {
            const classes = current.className.trim().split(/\s+/).filter((c: string) => c && !c.startsWith('_')).slice(0, 2);
            if (classes.length > 0) {
                selector += `.${classes.join('.')}`;
            }
        }

        const parentEl: Element | null = current.parentElement;
        if (parentEl) {
            const currentTag = current.tagName;
            const childrenArray: Element[] = Array.from(parentEl.children);
            const siblings = childrenArray.filter((c) => c.tagName === currentTag);
            if (siblings.length > 1) {
                const index = siblings.indexOf(current) + 1;
                selector += `:nth-of-type(${index})`;
            }
        }

        parts.unshift(selector);
        current = current.parentElement;
    }

    return parts.join(' > ');
}

/**
 * Generates an XPath for a given element.
 */
export function generateXPath(element: Element): string {
    if (element.id) {
        return `//*[@id="${element.id}"]`;
    }

    const parts: string[] = [];
    let current: Element | null = element;

    while (current && current.nodeType === Node.ELEMENT_NODE) {
        let index = 1;
        let sibling: Element | null = current.previousElementSibling;

        while (sibling) {
            if (sibling.tagName === current.tagName) {
                index++;
            }
            sibling = sibling.previousElementSibling;
        }

        const tagName = current.tagName.toLowerCase();
        parts.unshift(`${tagName}[${index}]`);
        current = current.parentElement;
    }

    return '/' + parts.join('/');
}

/**
 * Converts a DOM element into a serializable ElementMapping.
 */
export function elementToMapping(element: Element | null | undefined): ElementMapping {
    if (!element) {
        return {
            selector: 'unknown',
            tagName: 'unknown',
            classes: [],
            rect: { x: 0, y: 0, width: 0, height: 0 },
            visible: false,
        };
    }

    const rect = element.getBoundingClientRect();

    return {
        selector: generateSelector(element),
        tagName: element.tagName.toLowerCase(),
        id: element.id || undefined,
        classes: Array.from(element.classList),
        rect: {
            x: rect.x,
            y: rect.y,
            width: rect.width,
            height: rect.height,
        },
        visible: rect.width > 0 && rect.height > 0 && rect.top < window.innerHeight && rect.bottom > 0,
    };
}

/**
 * Scans the DOM for elements matching a selector, respecting the performance budget.
 */
export function queryElements(selector: string): Element[] {
    try {
        const all = document.querySelectorAll(selector);
        return Array.from(all).slice(0, PERF_MAX_ELEMENTS);
    } catch {
        return [];
    }
}
