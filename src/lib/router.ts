// Path-based routing for static hosting. Internal route ids keep the old "#/x" form.
export const BASE: string = import.meta.env.BASE_URL;
export const hrefOf = (route: string): string => BASE + route.replace(/^#\/?/, "") + (route.length > 2 ? "/" : "");
export const currentRoute = (): string => {
  let p = location.pathname;
  if (p.startsWith(BASE)) p = "/" + p.slice(BASE.length);
  p = p.replace(/\/+$/, "").replace(/\/index\.html$/, "");
  return "#" + (p || "/");
};
/** Old hash links (#/country/SA) are moved to real paths once, without a reload. */
export const migrateHash = () => { if (location.hash.startsWith("#/")) history.replaceState(null, "", hrefOf(location.hash)); };
