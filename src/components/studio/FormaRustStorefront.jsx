import { useQuery } from '@tanstack/react-query';

const storefrontUrl = 'https://base44.app/api/apps/6b1c1cfbe42197a1749bba38/files/mp/public/6b1c1cfbe42197a1749bba38/46e0c6115312c09ea23727ff45823d36_FormaRust-storefront.txt';
const policy = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; connect-src data: blob:; base-uri 'none'; form-action 'none'">`;

export default function FormaRustStorefront() {
  const storefront = useQuery({
    queryKey: ['formarust-storefront', storefrontUrl],
    staleTime: Infinity,
    retry: false,
    queryFn: async ({ signal }) => {
      const response = await fetch(storefrontUrl, { signal, credentials: 'omit' });
      if (!response.ok) throw new Error('Could not load the storefront.');
      const html = await response.text();
      if (!/^<!doctype html>/i.test(html)) throw new Error('Invalid storefront document.');
      return html.replace(/<head>/i, `<head>${policy}`).replace(/href="#(catalog|top|about)"/g, 'href="about:srcdoc#$1"');
    },
  });

  return (
    <section aria-label="FormaRust Object Exchange" className="mt-7 overflow-hidden rounded-2xl border border-border bg-card">
      {storefront.isPending && <p className="p-6 text-sm text-muted-foreground" role="status">Loading FormaRust Object Exchange…</p>}
      {storefront.isError && <p className="p-6 text-sm text-muted-foreground" role="alert">Could not load FormaRust Object Exchange. <button type="button" className="text-primary underline" onClick={() => storefront.refetch()}>Retry</button></p>}
      {storefront.isSuccess && (
        <iframe
          title="FormaRust Object Exchange interactive storefront"
          className="block h-[82svh] min-h-[30rem] w-full border-0"
          sandbox="allow-scripts allow-downloads allow-popups allow-forms"
          referrerPolicy="no-referrer"
          srcDoc={storefront.data}
        />
      )}
    </section>
  );
}