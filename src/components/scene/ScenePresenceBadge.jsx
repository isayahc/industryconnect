import { UsersRound } from 'lucide-react';

export default function ScenePresenceBadge({ presence, onRetry }) {
  const { status, count } = presence;
  const problems = {
    unavailable: 'Couldn’t connect to live walkers',
    scene: 'This scene version isn’t available for live walking',
    full: 'Live room is full',
  };
  const text = status === 'live' ? (count === 0 ? 'No other walkers' : `${count} other ${count === 1 ? 'walker' : 'walkers'}`)
    : problems[status] || 'Connecting to live walkers…';
  return (
    <div className="absolute left-3 top-16 flex max-w-[calc(100%-1.5rem)] items-center gap-2 rounded-md border border-border bg-background/90 px-2.5 py-1.5 text-xs text-foreground">
      <UsersRound className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
      <span role="status">{text}</span>
      {problems[status] && <button type="button" onClick={onRetry} className="font-semibold text-primary underline underline-offset-2">Retry</button>}
    </div>
  );
}