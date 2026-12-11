import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { authQuery } from '@/lib/AuthContext';
import { CATEGORIES } from '@/lib/categories';
import { STORE_SORTS } from '@/lib/storeBrowsing';
import { Button } from '@/components/ui/button';

export default function StorePreferences({ user }) {
  const queryClient = useQueryClient();
  const [category, setCategory] = useState(user.store_category || 'all');
  const [sort, setSort] = useState(user.store_sort || 'new');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const dirty = category !== (user.store_category || 'all') || sort !== (user.store_sort || 'new');
  const selectClass = 'mt-2 block h-9 w-full rounded-md border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring';

  async function save(event) {
    event.preventDefault();
    if (!dirty || saving) return;
    setSaving(true);
    setFeedback(null);
    const patch = { store_category: category, store_sort: sort };
    try {
      await base44.auth.updateMe(patch);
      queryClient.setQueryData(authQuery.queryKey, (cached) => cached?.user?.id === user.id ? { ...cached, user: { ...cached.user, ...patch } } : cached);
      setFeedback({ message: 'Store preferences saved.' });
    } catch {
      setFeedback({ error: true, message: 'Could not save your preferences. Please try again.' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="panel p-5 sm:p-7" aria-labelledby="store-preferences-heading">
      <h2 id="store-preferences-heading" className="text-xl font-semibold">Store browsing defaults</h2>
      <p className="mt-2 text-sm text-muted-foreground">Applied when you open the Store without filters. You can still change them while browsing.</p>
      <form onSubmit={save} className="mt-5 space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium">Default category<select className={selectClass} value={category} disabled={saving} onChange={(event) => { setCategory(event.target.value); setFeedback(null); }}><option value="all">All spaces</option>{CATEGORIES.map(({ id, short }) => <option key={id} value={id}>{short}</option>)}</select></label>
          <label className="text-sm font-medium">Default sort order<select className={selectClass} value={sort} disabled={saving} onChange={(event) => { setSort(event.target.value); setFeedback(null); }}>{STORE_SORTS.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}</select></label>
        </div>
        <div className="flex flex-wrap items-center gap-3"><Button type="submit" disabled={saving || !dirty}>{saving ? 'Saving…' : 'Save preferences'}</Button>{feedback && <p role={feedback.error ? 'alert' : 'status'} className={feedback.error ? 'text-sm text-destructive' : 'text-sm text-muted-foreground'}>{feedback.message}</p>}</div>
      </form>
    </section>
  );
}