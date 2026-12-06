import Library from "./library";

export default async function Dashboard({
  searchParams,
}: {
  searchParams: Promise<{ track?: string }>;
}) {
  const { track } = await searchParams;
  return <Library key={track} initialTrack={track} />;
}
