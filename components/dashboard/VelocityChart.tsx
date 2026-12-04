import React from 'react';
import Card from '@/components/ui/Card';
import EmptyState from '@/components/ui/EmptyState';
import type { SprintWithTasks } from '@/types/devflow';

const WIDTH = 600;
const HEIGHT = 180;
const PADDING = 20;
const MAX_SPRINTS = 6;

interface VelocityChartProps {
    sprints: SprintWithTasks[];
}

export default function VelocityChart({ sprints }: VelocityChartProps) {
    // Oldest to newest, keeping only the most recent sprints.
    const data = [...sprints]
        .sort((a, b) => a.startDate.localeCompare(b.startDate))
        .slice(-MAX_SPRINTS)
        .map((sprint) => ({
            id: sprint.id,
            name: sprint.name,
            points: sprint.tasks
                .filter((task) => task.status === 'DONE')
                .reduce((sum, task) => sum + task.storyPoints, 0),
        }));

    const maxPoints = Math.max(1, ...data.map((item) => item.points));
    const chartPoints = data.map((item, index) => ({
        ...item,
        x: ((index + 0.5) / data.length) * WIDTH,
        y: HEIGHT - PADDING - (item.points / maxPoints) * (HEIGHT - PADDING * 2),
    }));
    const line = chartPoints.map((point) => `${point.x},${point.y}`).join(' ');

    return (
        <Card>
            <h2 className="text-lg font-bold text-slate-900">Sprint Velocity</h2>
            <p className="mb-4 text-xs text-slate-600">Completed story points per sprint</p>

            {data.length === 0 ? (
                <EmptyState title="No sprint data yet" description="Create a sprint to see velocity." />
            ) : (
                <>
                    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-hidden="true" className="w-full">
                        <line
                            x1="0"
                            x2={WIDTH}
                            y1={HEIGHT - PADDING}
                            y2={HEIGHT - PADDING}
                            className="stroke-slate-300"
                        />
                        <polyline points={line} fill="none" strokeWidth="3" className="stroke-blue-700" />
                        {chartPoints.map((point) => (
                            <circle key={point.id} cx={point.x} cy={point.y} r="6" className="fill-blue-700" />
                        ))}
                    </svg>

                    <ol
                        className="grid gap-1 text-center text-xs"
                        style={{ gridTemplateColumns: `repeat(${data.length}, minmax(0, 1fr))` }}
                    >
                        {data.map((item) => (
                            <li key={item.id} className="min-w-0">
                                <p className="font-semibold text-slate-900">{item.points} pts</p>
                                <p className="truncate text-slate-600">{item.name}</p>
                            </li>
                        ))}
                    </ol>
                </>
            )}
        </Card>
    );
}