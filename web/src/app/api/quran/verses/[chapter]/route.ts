import { NextResponse } from "next/server";

const BASE_URL =
  "https://api.alquran.cloud/v1/surah/{chapter}/editions/quran-simple,en.asad,fr.hamidullah";

type Ayah = {
  numberInSurah: number;
  text: string;
};

type Edition = {
  edition?: {
    language: string;
  };
  ayahs?: Ayah[];
};

type VersesResponse = {
  data?: Edition[];
};

export async function GET(
  _request: Request,
  context: { params: Promise<{ chapter: string }> },
) {
  const { chapter } = await context.params;

  if (!chapter) {
    return NextResponse.json(
      { error: "Chapter is required" },
      { status: 400 },
    );
  }

  try {
    const url = BASE_URL.replace("{chapter}", chapter);
    const res = await fetch(url, { next: { revalidate: 3600 } });
    if (!res.ok) {
      return NextResponse.json(
        { error: "Failed to fetch verses" },
        { status: res.status },
      );
    }

    const data = (await res.json()) as VersesResponse;
    const editions = data?.data ?? [];

    const extract = (language: string) =>
      editions.find((edition) => edition?.edition?.language === language);

    const arabic = extract("ar");
    const english = extract("en");
    const french = extract("fr");

    const verses = (arabic?.ayahs ?? []).map((ayah, index) => ({
      number: ayah.numberInSurah,
      arabic: ayah.text,
      english: english?.ayahs?.[index]?.text ?? "",
      french: french?.ayahs?.[index]?.text ?? "",
    }));

    return NextResponse.json({ verses });
  } catch {
    return NextResponse.json(
      { error: "Unexpected error fetching verses" },
      { status: 500 },
    );
  }
}
