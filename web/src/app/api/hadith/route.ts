import { NextResponse } from "next/server";

const HADITH_API = "https://api.hadith.sutanlab.id/search/ahlina";

type HadithRecord = {
  number: string;
  arab: string;
  id: string;
  book: string;
  hadithUrl?: string;
};

type HadithResponse = {
  data?: {
    hadiths?: HadithRecord[];
  };
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q");

  if (!query) {
    return NextResponse.json(
      { error: "Query parameter q is required" },
      { status: 400 },
    );
  }

  try {
    const url = `${HADITH_API}?query=${encodeURIComponent(query)}&page=1&limit=10`;
    const res = await fetch(url, { next: { revalidate: 0 } });
    if (!res.ok) {
      return NextResponse.json(
        { error: "Failed to fetch hadith results" },
        { status: res.status },
      );
    }
    const json = (await res.json()) as HadithResponse;
    const results =
      json?.data?.hadiths?.map((item) => ({
        number: item.number,
        arabic: item.arab,
        translation: item.id,
        book: item.book,
        url: item.hadithUrl,
      })) ?? [];

    return NextResponse.json({ results });
  } catch {
    return NextResponse.json(
      { error: "Unexpected error fetching hadith" },
      { status: 500 },
    );
  }
}
