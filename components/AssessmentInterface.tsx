'use client';

// =============================================
// SeeMyLevel - Assessment Interface Component
// Audio Recording + AI Evaluation
// =============================================

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Mic, Square, Loader2, CheckCircle2, AlertCircle, RotateCcw } from 'lucide-react';
import type { RecordingState, AIAssessmentResult, CEFRLevel } from '@/types';

// =============================================
// Props Interface
// =============================================
interface AssessmentInterfaceProps {
    languageCode: string;
    languageName: string;
    languageFlag?: string;
    onComplete?: (result: AIAssessmentResult) => void;
}

// =============================================
// Constants
// =============================================
const MAX_RECORDING_SECONDS = 180; // 3 minutes
const MIN_RECORDING_SECONDS = 10;

// CEFR Level Colors - Rose theme gradient
const LEVEL_COLORS: Record<CEFRLevel, { bg: string; text: string; border: string }> = {
    A1: { bg: 'bg-red-500/20', text: 'text-red-400', border: 'border-red-500/50' },
    A2: { bg: 'bg-orange-500/20', text: 'text-orange-400', border: 'border-orange-500/50' },
    B1: { bg: 'bg-amber-500/20', text: 'text-amber-400', border: 'border-amber-500/50' },
    B2: { bg: 'bg-[#E85D75]/20', text: 'text-[#E85D75]', border: 'border-[#E85D75]/50' },
    C1: { bg: 'bg-[#F8C8D0]/20', text: 'text-[#F8C8D0]', border: 'border-[#F8C8D0]/50' },
    C2: { bg: 'bg-purple-500/20', text: 'text-purple-400', border: 'border-purple-500/50' },
};

// =============================================
// Timer Display Component
// =============================================
function TimerDisplay({ seconds, maxSeconds }: { seconds: number; maxSeconds: number }) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    const progress = (seconds / maxSeconds) * 100;

    const isWarning = seconds > maxSeconds * 0.8;

    return (
        <div className="flex flex-col items-center gap-2">
            <div className={`text-4xl font-mono font-bold tabular-nums ${isWarning ? 'text-red-400' : 'text-white'}`}>
                {String(minutes).padStart(2, '0')}:{String(remainingSeconds).padStart(2, '0')}
            </div>
            <div className="w-48 h-1.5 bg-white/10 rounded-full overflow-hidden">
                <div
                    className={`h-full transition-all duration-1000 rounded-full ${isWarning ? 'bg-red-500' : 'bg-[#E85D75]'}`}
                    style={{ width: `${Math.min(progress, 100)}%` }}
                />
            </div>
            <p className="text-xs text-white/40">
                {MAX_RECORDING_SECONDS / 60} min max
            </p>
        </div>
    );
}

// =============================================
// Result Display Component
// =============================================
function ResultDisplay({ result }: { result: AIAssessmentResult }) {
    const colors = LEVEL_COLORS[result.cefr_level];

    return (
        <div className="w-full max-w-md mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Main Level Badge */}
            <div className={`relative p-8 rounded-2xl ${colors.bg} border ${colors.border} backdrop-blur-sm`}>
                <div className="text-center">
                    <p className="text-sm uppercase tracking-widest text-white/60 mb-2">Your Level</p>
                    <h2 className={`text-7xl font-black ${colors.text}`}>
                        {result.cefr_level}
                    </h2>
                    <div className="mt-4 flex items-center justify-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-[#E85D75]" />
                        <span className="text-sm text-white/60">
                            {Math.round(result.confidence_score * 100)}% confidence
                        </span>
                    </div>
                </div>
            </div>

            {/* Justification */}
            <div className="p-5 rounded-xl bg-white/5 border border-white/10">
                <h3 className="text-sm font-medium text-white/80 mb-2">Assessment</h3>
                <p className="text-white/70 leading-relaxed">{result.justification}</p>
            </div>

            {/* Proof Snippet */}
            <div className="p-5 rounded-xl bg-white/5 border border-white/10">
                <h3 className="text-sm font-medium text-white/80 mb-2">Key Evidence</h3>
                <blockquote className="pl-4 border-l-2 border-[#E85D75]/50 italic text-white/60">
                    "{result.proof_snippet}"
                </blockquote>
            </div>

            {/* Strengths & Weaknesses */}
            <div className="grid grid-cols-2 gap-4">
                {result.strengths.length > 0 && (
                    <div className="p-4 rounded-xl bg-[#E85D75]/10 border border-[#E85D75]/20">
                        <h4 className="text-xs font-medium text-[#F8C8D0] uppercase tracking-wider mb-2">Strengths</h4>
                        <ul className="space-y-1">
                            {result.strengths.map((s, i) => (
                                <li key={i} className="text-sm text-white/70">• {s}</li>
                            ))}
                        </ul>
                    </div>
                )}
                {result.weaknesses.length > 0 && (
                    <div className="p-4 rounded-xl bg-[#2D1F24]/50 border border-[#2D1F24]">
                        <h4 className="text-xs font-medium text-white/60 uppercase tracking-wider mb-2">To Improve</h4>
                        <ul className="space-y-1">
                            {result.weaknesses.map((w, i) => (
                                <li key={i} className="text-sm text-white/70">• {w}</li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>
        </div>
    );
}

// =============================================
// Main Component
// =============================================
export default function AssessmentInterface({
    languageCode,
    languageName,
    languageFlag = '🌐',
    onComplete,
}: AssessmentInterfaceProps) {
    // State
    const [state, setState] = useState<RecordingState>('idle');
    const [elapsedSeconds, setElapsedSeconds] = useState(0);
    const [result, setResult] = useState<AIAssessmentResult | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [transcript, setTranscript] = useState<string>('');

    // Refs
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);
    const timerRef = useRef<NodeJS.Timeout | null>(null);
    const streamRef = useRef<MediaStream | null>(null);

    // =============================================
    // Cleanup
    // =============================================
    const cleanup = useCallback(() => {
        if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
        }
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
            mediaRecorderRef.current.stop();
        }
    }, []);

    useEffect(() => {
        return cleanup;
    }, [cleanup]);

    // =============================================
    // Start Recording
    // =============================================
    const startRecording = async () => {
        try {
            setError(null);
            setElapsedSeconds(0);
            audioChunksRef.current = [];

            const stream = await navigator.mediaDevices.getUserMedia({
                audio: {
                    echoCancellation: true,
                    noiseSuppression: true,
                    sampleRate: 44100,
                }
            });
            streamRef.current = stream;

            const mediaRecorder = new MediaRecorder(stream, {
                mimeType: MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
                    ? 'audio/webm;codecs=opus'
                    : 'audio/webm',
            });

            mediaRecorderRef.current = mediaRecorder;

            mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    audioChunksRef.current.push(event.data);
                }
            };

            mediaRecorder.onstop = async () => {
                const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
                await processAudio(audioBlob);
            };

            // Start recording
            mediaRecorder.start(1000); // Collect data every second
            setState('recording');

            // Start timer
            timerRef.current = setInterval(() => {
                setElapsedSeconds(prev => {
                    if (prev >= MAX_RECORDING_SECONDS - 1) {
                        stopRecording();
                        return MAX_RECORDING_SECONDS;
                    }
                    return prev + 1;
                });
            }, 1000);

        } catch (err) {
            console.error('Failed to start recording:', err);
            setError('Microphone access denied. Please allow microphone access and try again.');
            setState('error');
        }
    };

    // =============================================
    // Stop Recording
    // =============================================
    const stopRecording = () => {
        if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
        }

        if (elapsedSeconds < MIN_RECORDING_SECONDS) {
            setError(`Please record for at least ${MIN_RECORDING_SECONDS} seconds.`);
            cleanup();
            setState('idle');
            return;
        }

        setState('processing');

        if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
            mediaRecorderRef.current.stop();
        }

        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
        }
    };

    // =============================================
    // Process Audio - Send to Gemini Multimodal API
    // =============================================
    const processAudio = async (audioBlob: Blob) => {
        try {
            // Create FormData to send audio file
            const formData = new FormData();
            formData.append('audio', audioBlob, 'recording.webm');
            formData.append('language', languageCode);

            // Send to audio assessment API
            const response = await fetch('/api/assess-audio', {
                method: 'POST',
                body: formData,
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.error || 'Assessment failed');
            }

            // Store transcript if available
            if (data.transcript) {
                setTranscript(data.transcript);
            }

            setResult(data.result);
            setState('complete');
            onComplete?.(data.result);

        } catch (err) {
            console.error('Processing error:', err);
            setError(err instanceof Error ? err.message : 'Failed to process recording');
            setState('error');
        }
    };

    // =============================================
    // Reset
    // =============================================
    const reset = () => {
        cleanup();
        setState('idle');
        setElapsedSeconds(0);
        setResult(null);
        setError(null);
        setTranscript('');
        audioChunksRef.current = [];
    };

    // =============================================
    // Render
    // =============================================
    return (
        <div className="min-h-[70vh] flex flex-col items-center justify-center p-6">
            {/* Header */}
            <div className="text-center mb-12">
                <span className="text-6xl mb-4 block">{languageFlag}</span>
                <h1 className="text-2xl font-bold text-white mb-2">
                    {languageName} Assessment
                </h1>
                <p className="text-white/50">
                    {state === 'idle' && 'Speak naturally for 1-3 minutes. Be yourself.'}
                    {state === 'recording' && 'Recording... Speak clearly and naturally.'}
                    {state === 'processing' && 'Analyzing your speech...'}
                    {state === 'complete' && 'Assessment complete! 💅'}
                    {state === 'error' && 'Something went wrong'}
                </p>
            </div>

            {/* Main Content */}
            <div className="w-full max-w-lg">
                {/* Idle State */}
                {state === 'idle' && (
                    <div className="flex flex-col items-center gap-8">
                        <button
                            onClick={startRecording}
                            className="group relative w-40 h-40 rounded-full bg-gradient-to-br from-[#E85D75] to-[#D64A62] 
                         hover:from-[#F06A82] hover:to-[#E85D75] transition-all duration-300
                         shadow-[0_0_60px_rgba(232,93,117,0.3)] hover:shadow-[0_0_80px_rgba(232,93,117,0.5)]
                         hover:scale-105 active:scale-95"
                        >
                            <div className="absolute inset-2 rounded-full bg-gradient-to-br from-[#F8C8D0]/20 to-transparent" />
                            <Mic className="w-16 h-16 text-white absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2
                             group-hover:scale-110 transition-transform" />
                        </button>
                        <p className="text-white/40 text-sm">Click to start recording</p>
                    </div>
                )}

                {/* Recording State */}
                {state === 'recording' && (
                    <div className="flex flex-col items-center gap-8">
                        {/* Animated Recording Button */}
                        <button
                            onClick={stopRecording}
                            className="group relative w-40 h-40 rounded-full bg-gradient-to-br from-[#E85D75] to-[#D64A62]
                         shadow-[0_0_60px_rgba(232,93,117,0.4)] animate-pulse"
                        >
                            {/* Pulsing rings */}
                            <div className="absolute inset-0 rounded-full border-4 border-[#E85D75]/50 animate-ping" />
                            <div className="absolute -inset-4 rounded-full border-2 border-[#E85D75]/30 animate-pulse" />

                            <Square className="w-12 h-12 text-white absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                        </button>

                        <TimerDisplay seconds={elapsedSeconds} maxSeconds={MAX_RECORDING_SECONDS} />

                        <p className="text-white/40 text-sm">Click to stop recording</p>
                    </div>
                )}

                {/* Processing State */}
                {state === 'processing' && (
                    <div className="flex flex-col items-center gap-6">
                        <div className="relative w-32 h-32 flex items-center justify-center">
                            <div className="absolute inset-0 rounded-full border-4 border-white/10" />
                            <div className="absolute inset-0 rounded-full border-4 border-t-[#E85D75] animate-spin" />
                            <Loader2 className="w-12 h-12 text-[#E85D75] animate-spin" />
                        </div>
                        <div className="text-center">
                            <p className="text-white font-medium">Analyzing your speech...</p>
                            <p className="text-white/40 text-sm mt-1">Our AI is evaluating your level</p>
                        </div>
                    </div>
                )}

                {/* Complete State */}
                {state === 'complete' && result && (
                    <div className="space-y-8">
                        <ResultDisplay result={result} />

                        <div className="flex justify-center gap-4">
                            <button
                                onClick={reset}
                                className="flex items-center gap-2 px-6 py-3 rounded-full bg-white/10 hover:bg-white/20
                         text-white transition-colors"
                            >
                                <RotateCcw className="w-4 h-4" />
                                Try Again
                            </button>
                            <button
                                onClick={() => {
                                    // Save to localStorage for now (would use Supabase with auth)
                                    const savedBadges = JSON.parse(localStorage.getItem('seemylevel_badges') || '{}');
                                    savedBadges[languageCode] = {
                                        level: result.cefr_level,
                                        confidence: result.confidence_score,
                                        date: new Date().toISOString(),
                                        language: languageName,
                                    };
                                    localStorage.setItem('seemylevel_badges', JSON.stringify(savedBadges));
                                    // Redirect to profile
                                    window.location.href = '/profile';
                                }}
                                className="flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#E85D75] to-[#D64A62]
                         hover:from-[#F06A82] hover:to-[#E85D75] text-white font-semibold transition-all
                         shadow-[0_0_20px_rgba(232,93,117,0.3)]"
                            >
                                <CheckCircle2 className="w-4 h-4" />
                                Save to Profile
                            </button>
                        </div>
                    </div>
                )}

                {/* Error State */}
                {state === 'error' && (
                    <div className="flex flex-col items-center gap-6">
                        <div className="w-20 h-20 rounded-full bg-red-500/20 flex items-center justify-center">
                            <AlertCircle className="w-10 h-10 text-red-400" />
                        </div>
                        <div className="text-center">
                            <p className="text-red-400 font-medium">{error}</p>
                        </div>
                        <button
                            onClick={reset}
                            className="flex items-center gap-2 px-6 py-3 rounded-full bg-white/10 hover:bg-white/20
                       text-white transition-colors"
                        >
                            <RotateCcw className="w-4 h-4" />
                            Try Again
                        </button>
                    </div>
                )}
            </div>

            {/* Text Input Alternative (for testing/fallback) */}
            {state === 'idle' && (
                <div className="mt-12 w-full max-w-md">
                    <div className="relative">
                        <div className="absolute inset-0 bg-gradient-to-r from-white/5 to-transparent rounded-xl" />
                        <details className="group">
                            <summary className="cursor-pointer text-white/30 text-sm hover:text-white/50 transition-colors list-none flex items-center gap-2">
                                <span>Or type your text instead</span>
                                <span className="group-open:rotate-180 transition-transform">▼</span>
                            </summary>
                            <div className="mt-4 space-y-4">
                                <textarea
                                    placeholder="Write in your target language..."
                                    className="w-full h-32 px-4 py-3 bg-white/5 border border-white/10 rounded-xl
                           text-white placeholder:text-white/30 resize-none focus:outline-none
                           focus:border-[#E85D75]/50 transition-colors"
                                    onKeyDown={async (e) => {
                                        if (e.key === 'Enter' && e.metaKey) {
                                            const text = (e.target as HTMLTextAreaElement).value;
                                            if (text.length >= 20) {
                                                setState('processing');
                                                try {
                                                    const response = await fetch('/api/assess', {
                                                        method: 'POST',
                                                        headers: { 'Content-Type': 'application/json' },
                                                        body: JSON.stringify({ text, language: languageCode }),
                                                    });
                                                    const data = await response.json();
                                                    if (data.success) {
                                                        setResult(data.result);
                                                        setState('complete');
                                                        onComplete?.(data.result);
                                                    } else {
                                                        throw new Error(data.error);
                                                    }
                                                } catch (err) {
                                                    setError(err instanceof Error ? err.message : 'Assessment failed');
                                                    setState('error');
                                                }
                                            }
                                        }
                                    }}
                                />
                                <p className="text-xs text-white/30">Press ⌘+Enter to submit</p>
                            </div>
                        </details>
                    </div>
                </div>
            )}
        </div>
    );
}
