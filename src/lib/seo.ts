// Titles and descriptions shared by the browser and the build-time prerender.
type C = { iso: string; en: string; ar: string };
export const STATIC_ROUTES = ["#/", "#/countries", "#/sources", "#/methodology", "#/about"];
export function pageMeta(route: string, countries: C[], lang: "ar" | "en") {
  const ar = lang === "ar";
  const iso = route.startsWith("#/country/") ? route.split("/")[2] : "";
  const c = countries.find((x) => x.iso === iso);
  if (c) return { title: ar ? `ترندات ${c.ar} الآن | YusufTrend` : `Trends in ${c.en} | YusufTrend`, description: ar ? `أحدث الترندات في ${c.ar} من مصادر مفتوحة موثّقة، مع المصدر وآخر تحديث لكل عنصر.` : `Latest trends in ${c.en} from documented open sources, each with its source and last update.` };
  const m: Record<string, [string, string, string, string]> = {
    "#/": ["YusufTrend | ترندات حسب الدولة من مصادر موثّقة", "YusufTrend | Trends by country from verified sources", "اكتشف الترندات في 32 دولة من مصادر مفتوحة موثّقة. كل ترند يعرض مصدره ونوعه وآخر تحديث.", "Discover trends in 32 countries from documented open sources. Every trend shows its source, source type and last update."],
    "#/countries": ["الدول المغطاة | YusufTrend", "Covered countries | YusufTrend", "قائمة الدول الـ32 وجودة تغطية كل دولة.", "The 32 countries and the coverage quality of each."],
    "#/sources": ["المصادر وحالتها | YusufTrend", "Sources and health | YusufTrend", "المصادر المتصلة وغير المتصلة وحالة كل مصدر بدون ادعاء بيانات غير متوفرة.", "Connected and unconnected sources and the health of each, with no claims about data we do not have."],
    "#/methodology": ["المنهجية | YusufTrend", "Methodology | YusufTrend", "كيف نحسب الدرجة ومستوى الثقة وما الذي لا نحسبه بعد.", "How the score and confidence are computed, and what is not computed yet."],
    "#/about": ["حول وخصوصية وشروط | YusufTrend", "About, privacy and terms | YusufTrend", "عن المشروع، الخصوصية والشروط.", "About the project, privacy and terms."],
  };
  const e = m[route] ?? m["#/"]; return { title: ar ? e[0] : e[1], description: ar ? e[2] : e[3] };
}
