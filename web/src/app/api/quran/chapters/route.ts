import { NextResponse } from "next/server";

const QURAN_API = "https://api.alquran.cloud/v1/surah";

type SurahItem = {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: string;
};

type SurahResponse = {
  data?: SurahItem[];
};

export async function GET() {
  try {
    const res = await fetch(QURAN_API, { next: { revalidate: 86400 } });
    if (!res.ok) {
      return NextResponse.json(
        { error: "Failed to fetch chapters" },
        { status: res.status },
      );
    }

    const data = (await res.json()) as SurahResponse;
    const chapters =
      data?.data?.map((item) => ({
        number: item.number,
        name: item.name,
        englishName: item.englishName,
        englishTranslation: item.englishNameTranslation,
        verses: item.numberOfAyahs,
        revelation: item.revelationType,
      })) ?? [];

    return NextResponse.json({ chapters });
  } catch {
    return NextResponse.json(
      { error: "Unexpected error fetching chapters" },
      { status: 500 },
    );
  }
}
