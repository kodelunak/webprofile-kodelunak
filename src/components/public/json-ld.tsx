export function JsonLd({ value }: { value: Record<string, unknown> }) {
  const serializedValue = JSON.stringify(value).replace(/</g, "\\u003c");

  return (
    <script
      dangerouslySetInnerHTML={{ __html: serializedValue }}
      type="application/ld+json"
    />
  );
}
