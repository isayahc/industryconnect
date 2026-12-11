import { createFileRoute } from '@tanstack/react-router';
import ProfileSettings from '@/components/account/ProfileSettings';
import StorePreferences from '@/components/account/StorePreferences';
import { useAuth } from '@/lib/AuthContext';

export const Route = createFileRoute('/_authed/account')({
  head: () => ({ meta: [{ title: 'My Account — Imaginable Spaces' }] }),
  component: AccountPage,
});

function AccountPage() {
  const { user: routeUser } = Route.useRouteContext();
  const { user } = useAuth();
  const profile = user || routeUser;

  return (
    <div className="mx-auto max-w-2xl px-5 py-10 sm:px-8 sm:py-14">
      <header className="mb-7">
        <h1 className="text-3xl font-semibold sm:text-4xl">My Account</h1>
        <p className="mt-2 text-sm text-muted-foreground">Manage your profile and choose how the Store opens for you.</p>
      </header>
      <div key={profile.id} className="space-y-5">
        <ProfileSettings user={profile} />
        <StorePreferences user={profile} />
      </div>
    </div>
  );
}