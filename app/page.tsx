import Link from 'next/link';
import Badge from '@/components/ui/Badge';
import { buttonClasses } from '@/components/ui/Button';
import Card from '@/components/ui/Card';

interface FeatureHighlight {
  title: string;
  description: string;
}

const FEATURES: FeatureHighlight[] = [
  {
    title: 'Sprint Tracking',
    description: 'Plan sprints with start and end dates, and follow progress and days remaining.',
  },
  {
    title: 'Drag-and-Drop Kanban Board',
    description:
      'Move tasks through To Do, In Progress, Under Review, and Done, then search and filter them.',
  },
  {
    title: 'Built for Small Dev Teams',
    description:
      'Assign tasks to teammates and see who is working on what, without enterprise clutter.',
  },
];

export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-4 py-8 sm:px-6 lg:px-8">
      <Card className="sm:p-10">
        <Badge tone="blue">Sprint &amp; Task Tracker</Badge>

        <h1 className="mt-4 max-w-3xl text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl">
          Simple sprint and task tracking for small development teams.
        </h1>

        <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
          Organize sprints, assign tasks, move work across the board, and keep your deadlines in
          view.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/dashboard/board" className={buttonClasses()}>
            Open Kanban Board
          </Link>
          <Link href="/dashboard" className={buttonClasses({ variant: 'secondary' })}>
            View Sprint Dashboard
          </Link>
        </div>
      </Card>

      <section aria-label="Key features" className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        {FEATURES.map((feature) => (
          <Card key={feature.title}>
            <h2 className="text-lg font-bold text-slate-900">{feature.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{feature.description}</p>
          </Card>
        ))}
      </section>
    </main>
  );
}
