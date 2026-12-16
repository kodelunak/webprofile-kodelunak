export function transformMarkdownUrl(url: string, key: string): string {
  try {
    const parsedUrl = new URL(url);
    const allowedProtocols =
      key === "href"
        ? ["http:", "https:", "mailto:"]
        : ["http:", "https:"];

    return allowedProtocols.includes(parsedUrl.protocol) ? parsedUrl.href : "";
  } catch {
    return "";
  }
}
