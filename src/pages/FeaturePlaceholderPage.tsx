interface FeaturePlaceholderPageProps {
  title: string;
}

export function FeaturePlaceholderPage({ title }: FeaturePlaceholderPageProps) {
  return (
    <section aria-labelledby="feature-title">
      <p className="text-sm font-medium text-text-secondary">CliniCenter</p>
      <h1
        className="mt-1 text-3xl font-semibold tracking-tight text-brand-900"
        id="feature-title"
      >
        {title}
      </h1>
      <p className="mt-3 text-base leading-7 text-text-secondary">
        Esta área será implementada em uma próxima etapa.
      </p>
    </section>
  );
}
