import Link from "next/link";

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-12 text-zinc-900">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold tracking-tight">About DevFlow</h1>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href="https://devflow-nine-gamma.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-950 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-zinc-800"
          >
            <span
              className="h-2 w-2 rounded-full bg-emerald-400"
              aria-hidden="true"
            />
            <span>Live App on Vercel</span>
          </a>

          <a
            href="https://github.com/adelsolorenzohmi-cloud/devflow"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-zinc-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-zinc-900 transition hover:bg-zinc-100"
          >
            <span>GitHub Repository ↗</span>
          </a>
        </div>
      </div>

      <p className="mb-4 text-base leading-relaxed text-zinc-700">
        DevFlow is a full-stack task and sprint management web application built
        with Next.js App Router, Auth.js, Prisma, and Tailwind CSS by Masango
        Dewheretsoko and Adelso Tzep Chox.
      </p>

      <div className="mt-6 flex flex-wrap items-center gap-4 text-sm font-medium">
        <a
          href="https://devflow-nine-gamma.vercel.app/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-700 underline underline-offset-4 hover:text-blue-900"
        >
          Open Live Production Site (devflow-nine-gamma.vercel.app) ↗
        </a>
        <Link
          href="/"
          className="text-zinc-700 underline underline-offset-4 hover:text-zinc-950"
        >
          Back to Home
        </Link>
      </div>
    </main>
  );
}
