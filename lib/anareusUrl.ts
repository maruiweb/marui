export function anareusUrl(path: string, campaign: string) {
  const url = new URL(path);
  url.searchParams.set("utm_source", "tokyomarui-promo");
  url.searchParams.set("utm_medium", "referral");
  url.searchParams.set("utm_campaign", campaign);
  return url.toString();
}
