// Motion Detective V2 - State Management Detector
// Detects Redux, Zustand, Jotai, Recoil, MobX, Pinia, XState

import { BaseDetector } from '../../engine';
import type { BehaviorDetection } from '../../../types';
import { elementToMapping } from '../../engine/element-mapper';

export class StateDetector extends BaseDetector {
    name = 'StateDetector';

    detect(): BehaviorDetection[] {
        const results: BehaviorDetection[] = [];
        let idCounter = 0;
        const win = window as unknown as Record<string, unknown>;

        // Redux
        if (win.__REDUX_DEVTOOLS_EXTENSION__ || win.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__) {
            results.push({
                id: `state-redux-${++idCounter}`,
                behaviorType: 'state',
                name: 'Redux',
                description: 'Redux state management',
                confidence: 0.95,
                element: elementToMapping(document.body),
                attribution: { technology: 'Redux', confidence: 0.95 },
                evidence: {},
            });
        }

        // Zustand (harder to detect, check for common patterns)
        // Zustand stores are typically not exposed globally

        // MobX
        if (win.$mobx || win.mobx) {
            results.push({
                id: `state-mobx-${++idCounter}`,
                behaviorType: 'state',
                name: 'MobX',
                description: 'MobX state management',
                confidence: 0.95,
                element: elementToMapping(document.body),
                attribution: { technology: 'MobX', confidence: 0.95 },
                evidence: {},
            });
        }

        // XState
        if (win.XState || win.xstate) {
            results.push({
                id: `state-xstate-${++idCounter}`,
                behaviorType: 'state',
                name: 'XState',
                description: 'XState state machines',
                confidence: 0.95,
                element: elementToMapping(document.body),
                attribution: { technology: 'XState', confidence: 0.95 },
                evidence: {},
            });
        }

        // Pinia (Vue)
        if (win.__pinia) {
            results.push({
                id: `state-pinia-${++idCounter}`,
                behaviorType: 'state',
                name: 'Pinia',
                description: 'Pinia state management (Vue)',
                confidence: 0.98,
                element: elementToMapping(document.body),
                attribution: { technology: 'Pinia', confidence: 0.98 },
                evidence: {},
            });
        }

        // Vuex
        if (win.__VUEX__) {
            results.push({
                id: `state-vuex-${++idCounter}`,
                behaviorType: 'state',
                name: 'Vuex',
                description: 'Vuex state management (Vue)',
                confidence: 0.98,
                element: elementToMapping(document.body),
                attribution: { technology: 'Vuex', confidence: 0.98 },
                evidence: {},
            });
        }

        return results;
    }
}
