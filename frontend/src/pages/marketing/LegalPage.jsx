import PublicLayout from "../../components/layout/PublicLayout";

export default function LegalPage({ title, updated, sections }) {
  return (
    <PublicLayout>
      <article className="max-w-3xl mx-auto px-4 md:px-8 py-12">
        <h1 className="font-display font-extrabold text-3xl text-ink mb-2">{title}</h1>
        <p className="text-xs font-mono text-on-surface-variant mb-8">Last updated: {updated}</p>
        {sections.map((s) => (
          <section key={s.heading} className="mb-7">
            <h2 className="font-display font-semibold text-lg text-ink mb-2">{s.heading}</h2>
            <p className="text-sm text-on-surface-variant leading-relaxed">{s.body}</p>
          </section>
        ))}
      </article>
    </PublicLayout>
  );
}