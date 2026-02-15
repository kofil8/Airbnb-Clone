export default function ListingDetailPage({ params }: { params: { id: string } }) {
  return <div className="space-y-2"><h1 className="text-2xl font-semibold">Listing {params.id}</h1><p>Listing details, gallery, calendar and reserve widget go here.</p></div>;
}
