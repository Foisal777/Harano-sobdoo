import { NextResponse } from "next/server";
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const lat = searchParams.get("lat") || "23.81", lng = searchParams.get("lng") || "90.41";
  try {
    const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,weather_code&timezone=Asia%2FDhaka`, { next: { revalidate: 1800 } });
    const j = await r.json();
    const code = j?.current?.weather_code ?? 0, tempC = j?.current?.temperature_2m ?? null;
    const kind = [51,53,55,61,63,65,80,81,82,95].includes(code) ? "rain" : [45,48].includes(code) ? "fog" : code >= 2 ? "cloud" : "clear";
    const labelBn = kind === "rain" ? "বৃষ্টি হচ্ছে" : kind === "fog" ? "কুয়াশা" : kind === "cloud" ? "মেঘলা আকাশ" : "পরিষ্কার আকাশ";
    return NextResponse.json({ ok: true, kind, labelBn, tempC, source: "Open-Meteo" });
  } catch {
    return NextResponse.json({ ok: false, kind: "clear", labelBn: "আবহাওয়া জানা যায়নি", tempC: null });
  }
}
