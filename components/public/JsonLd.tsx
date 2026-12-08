interface JsonLdProps {
  data: Record<string, unknown> | Array<Record<string, unknown> | null | undefined> | null | undefined;
}

export function JsonLd({ data }: JsonLdProps) {
  if (!data) return null;

  const items = Array.isArray(data)
    ? data.filter((entry): entry is Record<string, unknown> => Boolean(entry))
    : [data];

  if (items.length === 0) return null;

  return (
    <>
      {items.map((item, idx) => (
        <script
          key={idx}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(item) }}
        />
      ))}
    </>
  );
}
