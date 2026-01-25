'use client';

// =============================================
// SeeMyLevel - Progression Chart Component
// Beautiful line chart showing CEFR level over time
// =============================================

import React from 'react';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Area,
    AreaChart,
} from 'recharts';
import type { Assessment } from '@/types/database';

interface ProgressionChartProps {
    assessments: Assessment[];
    languageCode?: string;
}

// Convert CEFR level to numeric value for charting
const levelToNumber = (level: string): number => {
    const levels: Record<string, number> = {
        'A1': 1,
        'A2': 2,
        'B1': 3,
        'B2': 4,
        'C1': 5,
        'C2': 6,
    };
    return levels[level] || 0;
};

// Convert numeric value back to CEFR level
const numberToLevel = (num: number): string => {
    const levels = ['', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
    return levels[Math.round(num)] || '';
};

// Custom tooltip component
const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        const level = numberToLevel(payload[0].value);
        return (
            <div className="bg-[#1a1a1a] border border-[#e85d75]/30 rounded-xl p-3 shadow-lg">
                <p className="text-white/60 text-xs mb-1">{label}</p>
                <p className="text-[#e85d75] font-bold text-xl">{level}</p>
                {payload[0].payload.language && (
                    <p className="text-white/40 text-xs">{payload[0].payload.language}</p>
                )}
            </div>
        );
    }
    return null;
};

export default function ProgressionChart({ assessments, languageCode }: ProgressionChartProps) {
    // Filter by language if specified
    const filteredAssessments = languageCode
        ? assessments.filter(a => a.language_code === languageCode)
        : assessments;

    // Sort by date and prepare chart data
    const chartData = filteredAssessments
        .sort((a, b) => new Date(a.assessed_at).getTime() - new Date(b.assessed_at).getTime())
        .map(assessment => ({
            date: new Date(assessment.assessed_at).toLocaleDateString('fr-FR', {
                day: 'numeric',
                month: 'short',
            }),
            level: levelToNumber(assessment.cefr_level),
            language: assessment.language_name,
            fullDate: assessment.assessed_at,
        }));

    if (chartData.length === 0) {
        return (
            <div className="w-full h-64 flex items-center justify-center bg-[#e85d75]/5 rounded-2xl border border-[#e85d75]/10">
                <p className="text-white/40">Aucune donnée de progression disponible</p>
            </div>
        );
    }

    return (
        <div className="w-full">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <svg width="20" height="18" viewBox="0 0 56 52" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                        <linearGradient id="chartBarGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" stopColor="#e85d75" />
                            <stop offset="100%" stopColor="#c94158" />
                        </linearGradient>
                    </defs>
                    <rect x="0" y="36" width="12" height="16" rx="3" fill="url(#chartBarGradient)" opacity="0.4" />
                    <rect x="16" y="24" width="12" height="28" rx="3" fill="url(#chartBarGradient)" opacity="0.6" />
                    <rect x="32" y="12" width="12" height="40" rx="3" fill="url(#chartBarGradient)" opacity="0.8" />
                    <rect x="48" y="0" width="12" height="52" rx="3" fill="url(#chartBarGradient)" opacity="1" />
                </svg>
                Ma Progression
            </h3>

            <div className="w-full h-64 bg-gradient-to-br from-[#0a0a0a] to-[#1a1a1a] rounded-2xl border border-[#e85d75]/10 p-4">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <defs>
                            <linearGradient id="colorLevel" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#e85d75" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#e85d75" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="rgba(255,255,255,0.05)"
                            vertical={false}
                        />
                        <XAxis
                            dataKey="date"
                            stroke="rgba(255,255,255,0.3)"
                            tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 12 }}
                            axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                        />
                        <YAxis
                            domain={[0, 6]}
                            ticks={[1, 2, 3, 4, 5, 6]}
                            tickFormatter={numberToLevel}
                            stroke="rgba(255,255,255,0.3)"
                            tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 12 }}
                            axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                        />
                        <Tooltip content={<CustomTooltip />} />
                        <Area
                            type="monotone"
                            dataKey="level"
                            stroke="#e85d75"
                            strokeWidth={3}
                            fill="url(#colorLevel)"
                            dot={{ fill: '#e85d75', strokeWidth: 2, stroke: '#0a0a0a', r: 5 }}
                            activeDot={{ r: 8, fill: '#e85d75', stroke: '#fafafa', strokeWidth: 2 }}
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>

            {/* Legend */}
            <div className="flex justify-center gap-6 mt-4 text-xs text-white/40">
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-[#e85d75]" />
                    <span>Niveau CEFR</span>
                </div>
                <span>{chartData.length} évaluation{chartData.length > 1 ? 's' : ''}</span>
            </div>
        </div>
    );
}
