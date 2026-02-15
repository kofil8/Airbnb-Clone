export default function SearchPage() {
  const hasMapbox = Boolean(process.env.MAPBOX_TOKEN);

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <section className="space-y-2 rounded-xl border bg-white p-4">
        <h1 className="text-2xl font-semibold">Search stays</h1>
        <p>Filters: dates, guests, amenities, property type, and price range.</p>
      </section>
      <section className="rounded-xl border bg-white p-4">
        {hasMapbox ? (
          <div className="h-64 rounded bg-slate-100 p-2">Mapbox map would render here.</div>
        ) : (
          <div className="h-64 rounded bg-amber-50 p-4 text-amber-800">
            MAPBOX_TOKEN is not set. Showing list-only fallback.
          </div>
        )}
      </section>
    </div>
  );
}
