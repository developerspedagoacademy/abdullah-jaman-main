/**
 * One block of structured data.
 *
 * Every payload is built from local content, but `<` is still escaped: a
 * closing `</script>` inside any string would end the tag early, and the
 * escape costs nothing to keep.
 */
export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
