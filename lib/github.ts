import { cacheLife } from 'next/cache';

const REPO_API = 'https://api.github.com/repos/adelsolorenzohmi-cloud/devflow';
const MAX_ITEMS = 8;

export interface GitHubActivity {
  id: string;
  type: 'pr' | 'commit';
  label: string;
  title: string;
  author: string;
  date: string;
  url: string;
}

interface PullResponse {
  number: number;
  title: string;
  state: 'open' | 'closed';
  merged_at: string | null;
  updated_at: string;
  html_url: string;
  user: { login: string } | null;
}

interface CommitResponse {
  sha: string;
  html_url: string;
  commit: {
    message: string;
    author: { name: string; date: string } | null;
  };
}

async function fetchGitHub<T>(path: string): Promise<T> {
  const response = await fetch(`${REPO_API}${path}`, {
    headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'devflow-app' },
  });

  // Throwing keeps failed responses out of the cache.
  if (!response.ok) throw new Error(`GitHub request failed: ${response.status}`);

  return (await response.json()) as T;
}

function pullLabel(pull: PullResponse): string {
  const status = pull.merged_at ? 'Merged' : pull.state === 'open' ? 'Open' : 'Closed';
  return `PR #${pull.number} ${status}`;
}

export async function getGitHubActivity(): Promise<GitHubActivity[]> {
  'use cache';
  cacheLife({ stale: 300, revalidate: 300, expire: 3600 });

  const [pulls, commits] = await Promise.all([
    fetchGitHub<PullResponse[]>('/pulls?state=all&sort=updated&direction=desc&per_page=5'),
    fetchGitHub<CommitResponse[]>('/commits?per_page=5'),
  ]);

  const pullItems: GitHubActivity[] = pulls.map((pull) => ({
    id: `pr-${pull.number}`,
    type: 'pr',
    label: pullLabel(pull),
    title: pull.title,
    author: pull.user?.login ?? 'Unknown',
    date: pull.updated_at,
    url: pull.html_url,
  }));

  const commitItems: GitHubActivity[] = commits.map((item) => ({
    id: item.sha,
    type: 'commit',
    label: `Commit ${item.sha.slice(0, 7)}`,
    title: item.commit.message.split('\n')[0],
    author: item.commit.author?.name ?? 'Unknown',
    date: item.commit.author?.date ?? '',
    url: item.html_url,
  }));

  return [...pullItems, ...commitItems]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, MAX_ITEMS);
}
