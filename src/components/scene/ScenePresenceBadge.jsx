import { UsersRound } from 'lucide-react';

export default function ScenePresenceBadge({ presence }) {
  const { status, count } = presence;
  const text = status === 'live' ? (count === 0 ? 'No other walkers' : `${count} other ${count === 1 ? 'walker' : 'walkers'}`)
    : status === 'unavailable' ? 'Live walkers unavailable' : 'Connecting to live walkers…';
  return (
    <div role="status" className="pointer-events-none absolute left-3 top-16 flex items-center gap-1.5 rounded-md border border-border bg-background/90 px-2.5 py-1.5 text-xs text-foreground">
      <UsersRound className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
      {text}
    </div>
  );
}