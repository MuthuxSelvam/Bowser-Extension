import { useEffect, useState, useCallback } from 'react';
import type { DetectionResult, BehaviorDetection, BehaviorType, Message } from '../types';

// Category metadata for grouping
const CATEGORY_CONFIG: Record<BehaviorType, { icon: string; label: string; color: string }> = {
    scroll: { icon: '🌀', label: 'Scroll Effects', color: 'green' },
    motion: { icon: '✨', label: 'Animation & Motion', color: 'purple' },
    '3d': { icon: '🎮', label: '3D & WebGL', color: 'cyan' },
    layout: { icon: '📐', label: 'Layout Animations', color: 'orange' },
    framework: { icon: '⚛️', label: 'Frameworks', color: 'blue' },
    styling: { icon: '🎨', label: 'Styling & Design', color: 'pink' },
    state: { icon: '🗄️', label: 'State Management', color: 'yellow' },
    analytics: { icon: '📊', label: 'Analytics', color: 'red' },
    fonts: { icon: '🔤', label: 'Fonts & Typography', color: 'gray' },
    icons: { icon: '🎯', label: 'Icon Libraries', color: 'indigo' },
    media: { icon: '🎬', label: 'Media & Players', color: 'rose' },
    cms: { icon: '📝', label: 'CMS & Platforms', color: 'emerald' },
    build: { icon: '🔧', label: 'Build Tools', color: 'amber' },
    performance: { icon: '⚡', label: 'Performance', color: 'lime' },
    accessibility: { icon: '♿', label: 'Accessibility', color: 'teal' },
};

function App() {
    const [result, setResult] = useState<DetectionResult | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const requestScan = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
            const tabId = tabs[0]?.id;

            if (!tabId) {
                setError('No active tab found.');
                setLoading(false);
                return;
            }

            chrome.tabs.sendMessage(tabId, { type: 'SCAN_REQUEST' } as Message);
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Failed to request scan.');
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        const isExtension = typeof chrome !== 'undefined' && !!chrome.runtime?.onMessage;

        if (!isExtension) {
            // Dev mode: mock data
            setTimeout(() => {
                setResult({
                    url: 'http://localhost:3000',
                    timestamp: Date.now(),
                    scanDuration: 45.2,
                    behaviors: [
                        { id: '1', behaviorType: 'scroll', name: 'GSAP Horizontal Scroll', description: 'Pin + Scrub + Snap horizontal gallery', confidence: 0.95, element: { selector: '.gallery', tagName: 'section', classes: ['gallery'], rect: { x: 0, y: 0, width: 1200, height: 800 }, visible: true }, attribution: { technology: 'GSAP ScrollTrigger', confidence: 0.98 }, evidence: { pin: true, scrub: 1, snap: 0.1 } },
                        { id: '2', behaviorType: 'framework', name: 'Next.js 14', description: 'Next.js with App Router', confidence: 0.98, element: { selector: '#__next', tagName: 'div', classes: [], rect: { x: 0, y: 0, width: 1200, height: 800 }, visible: true }, attribution: { technology: 'Next.js', confidence: 0.98 }, evidence: {} },
                        { id: '3', behaviorType: 'framework', name: 'React 18.2.0', description: 'React library detected', confidence: 0.98, element: { selector: '#root', tagName: 'div', classes: [], rect: { x: 0, y: 0, width: 1200, height: 800 }, visible: true }, attribution: { technology: 'React', confidence: 0.98 }, evidence: {} },
                        { id: '4', behaviorType: 'styling', name: 'Tailwind CSS', description: 'Tailwind CSS with JIT mode', confidence: 0.92, element: { selector: 'body', tagName: 'body', classes: [], rect: { x: 0, y: 0, width: 1200, height: 800 }, visible: true }, attribution: { technology: 'Tailwind CSS', confidence: 0.92 }, evidence: {} },
                        { id: '5', behaviorType: 'motion', name: 'Framer Motion Spring', description: 'Spring animation on opacity + translateY', confidence: 0.85, element: { selector: '.card', tagName: 'div', classes: ['card'], rect: { x: 100, y: 200, width: 300, height: 400 }, visible: true }, attribution: { technology: 'Framer Motion', confidence: 0.88 }, evidence: {} },
                        { id: '6', behaviorType: 'analytics', name: 'Google Analytics 4', description: 'GA4 tracking active', confidence: 0.95, element: { selector: 'body', tagName: 'body', classes: [], rect: { x: 0, y: 0, width: 1200, height: 800 }, visible: true }, attribution: { technology: 'Google Analytics', confidence: 0.95 }, evidence: {} },
                        { id: '7', behaviorType: 'fonts', name: 'Google Fonts', description: '3 font families loaded', confidence: 0.98, element: { selector: 'head', tagName: 'head', classes: [], rect: { x: 0, y: 0, width: 0, height: 0 }, visible: false }, attribution: { technology: 'Google Fonts', confidence: 0.98 }, evidence: {} },
                    ],
                    errors: [],
                });
                setLoading(false);
            }, 300);
            return;
        }

        const listener = (message: Message) => {
            if (message.type === 'SCAN_RESULT' && message.payload) {
                setResult(message.payload as DetectionResult);
                setLoading(false);
            }
        };

        chrome.runtime.onMessage.addListener(listener);
        requestScan();

        return () => {
            chrome.runtime.onMessage.removeListener(listener);
        };
    }, [requestScan]);

    const handleHighlight = useCallback((selector: string) => {
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            if (tabs[0]?.id) {
                chrome.tabs.sendMessage(tabs[0].id, {
                    type: 'HIGHLIGHT_ELEMENT',
                    payload: { selector },
                } as Message);
            }
        });
    }, []);

    const handleClearHighlight = useCallback(() => {
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            if (tabs[0]?.id) {
                chrome.tabs.sendMessage(tabs[0].id, { type: 'CLEAR_HIGHLIGHTS' } as Message);
            }
        });
    }, []);

    if (loading) {
        return (
            <div className="w-96 min-h-[400px] bg-gray-950 text-white flex items-center justify-center">
                <div className="flex flex-col items-center gap-3">
                    <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-green-500"></div>
                    <span className="text-xs text-gray-400 font-mono">SCANNING RUNTIME...</span>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="w-96 min-h-[200px] bg-gray-950 text-white flex items-center justify-center p-6">
                <div className="text-center">
                    <p className="text-red-400 text-sm mb-4">{error}</p>
                    <button onClick={requestScan} className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded text-sm">
                        Retry Scan
                    </button>
                </div>
            </div>
        );
    }

    const groupedBehaviors = groupByType(result?.behaviors || []);
    const totalCount = result?.behaviors.length || 0;

    return (
        <div className="w-96 bg-gray-950 text-white min-h-screen font-sans border-l border-gray-800">
            {/* Header */}
            <header className="px-5 py-4 border-b border-gray-800 bg-gray-950/80 backdrop-blur sticky top-0 z-10">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-lg font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-green-400 to-emerald-400">
                            Motion Detective
                        </h1>
                        <p className="text-[10px] text-gray-500 font-mono mt-0.5 tracking-wide">
                            V2 COMPLETE • {totalCount} DETECTIONS
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="text-[10px] text-gray-600 font-mono">
                            {result?.scanDuration.toFixed(1)}ms
                        </span>
                        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.5)]"></div>
                    </div>
                </div>
            </header>

            <main className="p-4 space-y-4">
                {Object.entries(CATEGORY_CONFIG).map(([type, config]) => {
                    const behaviors = groupedBehaviors[type as BehaviorType] || [];
                    if (behaviors.length === 0) return null;

                    return (
                        <CategorySection
                            key={type}
                            icon={config.icon}
                            label={config.label}
                            behaviors={behaviors}
                            onHighlight={handleHighlight}
                            onClearHighlight={handleClearHighlight}
                        />
                    );
                })}

                {totalCount === 0 && (
                    <div className="text-center py-10">
                        <p className="text-gray-500 text-sm">No technologies detected on this page.</p>
                    </div>
                )}

                {result?.errors && result.errors.length > 0 && (
                    <div className="p-3 bg-red-950/30 border border-red-900/50 rounded-md">
                        <p className="text-[10px] text-red-400 font-mono uppercase mb-2">Errors</p>
                        {result.errors.map((e, i) => (
                            <p key={i} className="text-xs text-red-300">{e}</p>
                        ))}
                    </div>
                )}
            </main>

            <footer className="px-5 py-3 border-t border-gray-800 text-center">
                <p className="text-[10px] text-gray-600">Hover to highlight • Click to copy selector</p>
            </footer>
        </div>
    );
}

interface CategorySectionProps {
    icon: string;
    label: string;
    behaviors: BehaviorDetection[];
    onHighlight: (selector: string) => void;
    onClearHighlight: () => void;
}

function CategorySection({ icon, label, behaviors, onHighlight, onClearHighlight }: CategorySectionProps) {
    return (
        <div className="bg-gray-900/30 rounded-lg p-3 border border-gray-800/50">
            <div className="flex items-center gap-2 mb-2">
                <span className="text-sm">{icon}</span>
                <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider">{label}</h2>
                <span className="text-[10px] text-gray-600 font-mono ml-auto">({behaviors.length})</span>
            </div>

            <div className="space-y-1.5">
                {behaviors.map((b) => (
                    <BehaviorRow
                        key={b.id}
                        behavior={b}
                        onMouseEnter={() => onHighlight(b.element.selector)}
                        onMouseLeave={onClearHighlight}
                    />
                ))}
            </div>
        </div>
    );
}

interface BehaviorRowProps {
    behavior: BehaviorDetection;
    onMouseEnter: () => void;
    onMouseLeave: () => void;
}

function BehaviorRow({ behavior, onMouseEnter, onMouseLeave }: BehaviorRowProps) {
    const handleClick = () => {
        navigator.clipboard.writeText(behavior.element.selector);
    };

    return (
        <div
            className="group flex items-center gap-2 p-2 rounded bg-gray-800/30 hover:bg-gray-800/60 cursor-pointer transition-all border border-transparent hover:border-green-900/30"
            onMouseEnter={onMouseEnter}
            onMouseLeave={onMouseLeave}
            onClick={handleClick}
        >
            <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                    <span className="text-sm text-white font-medium truncate">{behavior.name}</span>
                    <ConfidenceDot confidence={behavior.confidence} />
                </div>
                <p className="text-[10px] text-gray-500 truncate" title={behavior.description}>
                    {behavior.description}
                </p>
            </div>
            {behavior.attribution && (
                <span className="text-[9px] text-green-400/80 bg-green-950/30 px-1.5 py-0.5 rounded whitespace-nowrap">
                    {behavior.attribution.technology}
                </span>
            )}
        </div>
    );
}

function ConfidenceDot({ confidence }: { confidence: number }) {
    const color = confidence >= 0.9 ? 'bg-green-500' : confidence >= 0.7 ? 'bg-yellow-500' : 'bg-gray-500';
    return (
        <span
            className={`w-1.5 h-1.5 rounded-full ${color}`}
            title={`${(confidence * 100).toFixed(0)}% confidence`}
        />
    );
}

function groupByType(behaviors: BehaviorDetection[]): Record<BehaviorType, BehaviorDetection[]> {
    const grouped: Record<string, BehaviorDetection[]> = {};

    for (const b of behaviors) {
        if (!grouped[b.behaviorType]) {
            grouped[b.behaviorType] = [];
        }
        grouped[b.behaviorType].push(b);
    }

    return grouped as Record<BehaviorType, BehaviorDetection[]>;
}

export default App;
