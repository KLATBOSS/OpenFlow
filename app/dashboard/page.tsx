import Library from "./library";

export default async function Dashboard({
  searchParams,
}: {
  searchParams: Promise<{ track?: string; q?: string; missed?: string }>;
}) {
  const { track, q, missed } = await searchParams;
  // The filters live in the URL, so a copied address restores the same view.
  // Passing them as initial props keeps the first paint correct without waiting
  // for a client-side read of window.location, and dropping the old `key` lets
  // the component sync props through an effect instead of remounting.
  return (
    <Library initialTrack={track} initialQuery={q} initialMissed={missed === "1"} />
  );
}
