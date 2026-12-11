const STEPS = [
  {
    n: "01",
    title: "Author the space",
    body: "Describe rooms, heights and placements as declarative JSON in the open-industries workbench. Every edit is a revision.",
  },
  {
    n: "02",
    title: "Preview every room",
    body: "The viewer renders the scene package in 3D before anyone pays. If a wall is wrong, you will see it here.",
  },
  {
    n: "03",
    title: "Publish and sell",
    body: "Set prices for your models and optionally offer a bundle. Buyers download the assets they own from their library.",
  },
];

export default function HowItWorks() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
      <p className="mono-label">how it works</p>
      <div className="mt-8 grid gap-px overflow-hidden rounded-2xl border border-border/80 bg-border/70 md:grid-cols-3">
        {STEPS.map((step) => (
          <div key={step.n} className="bg-background p-7">
            <span className="font-mono text-[11px] tracking-[0.2em] text-primary">{step.n}</span>
            <h3 className="mt-5 font-heading text-[17px] font-semibold">{step.title}</h3>
            <p className="mt-2.5 text-[13px] leading-relaxed text-muted-foreground">{step.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}