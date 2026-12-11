import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { authQuery } from '@/lib/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function ProfileSettings({ user }) {
  const queryClient = useQueryClient();
  const savedName = user.display_name || user.full_name || '';
  const [name, setName] = useState(savedName);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const canSave = Boolean(name.trim()) && name.trim() !== savedName && !saving;

  async function save(event) {
    event.preventDefault();
    if (!canSave) return;
    setSaving(true);
    setFeedback(null);
    try {
      await base44.auth.updateMe({ display_name: name.trim() });
      queryClient.setQueryData(authQuery.queryKey, (cached) => cached?.user?.id === user.id ? { ...cached, user: { ...cached.user, display_name: name.trim() } } : cached);
      setName(name.trim());
      setFeedback({ message: 'Profile saved.' });
    } catch {
      setFeedback({ error: true, message: 'Could not save your profile. Please try again.' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="panel p-5 sm:p-7" aria-labelledby="profile-heading">
      <h2 id="profile-heading" className="text-xl font-semibold">Profile</h2>
      <form onSubmit={save} className="mt-5 space-y-5">
        <div><label htmlFor="profile-name" className="text-sm font-medium">Display name</label>
          <Input id="profile-name" autoComplete="nickname" className="mt-2" value={name} maxLength={80} required disabled={saving} onChange={(event) => { setName(event.target.value); setFeedback(null); }} /></div>
        <div><label htmlFor="profile-email" className="text-sm font-medium">Email address</label>
          <Input id="profile-email" type="email" className="mt-2" value={user.email || ''} readOnly aria-describedby="profile-email-note" />
          <p id="profile-email-note" className="mt-2 text-xs text-muted-foreground">This is the email you use to log in. It can’t be changed here.</p></div>
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={!canSave}>{saving ? 'Saving…' : 'Save profile'}</Button>
          {feedback && <p role={feedback.error ? 'alert' : 'status'} className={feedback.error ? 'text-sm text-destructive' : 'text-sm text-muted-foreground'}>{feedback.message}</p>}
        </div>
      </form>
    </section>
  );
}