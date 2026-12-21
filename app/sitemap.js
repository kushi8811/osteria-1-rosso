export default function sitemap() {
  const SITE_URL = "https://www.anticaosteria1rosso.com";

  const paths = ["", "/about", "/menu", "/gallery", "/booking", "/new-year"];

  return paths.map((path) => ({
    url: SITE_URL + path,
    changeFrequency: path === "" ? "weekly" : "monthly",
    priority: path === "" ? 1 : 0.8,
  }));
}
