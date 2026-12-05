// Turns a pasted Instagram address into a canonical post, reel, or TV permalink.
// The Graph API feed in ./feed.ts is kept for later and is not used by the page.

const reserved = new Set(["p", "reel", "tv"]);

function permalinkParts(value: string) {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (url.protocol !== "https:") return null;
  if (url.hostname !== "www.instagram.com" && url.hostname !== "instagram.com") return null;
  const parts = url.pathname.split("/").filter(Boolean);
  const kindAt = parts.findIndex((part) => reserved.has(part));
  const code = kindAt >= 0 ? parts[kindAt + 1] : undefined;
  if (kindAt < 0 || !code || !/^[A-Za-z0-9_-]+$/.test(code)) return null;
  if (kindAt > 1) return null;
  const username = kindAt === 1 ? parts[0] : null;
  if (username && !/^[A-Za-z0-9._]+$/.test(username)) return null;
  return { username, kind: parts[kindAt], code };
}

export function instagramEmbedUrls(urls: readonly string[]) {
  return urls.flatMap((value) => {
    const parts = permalinkParts(value);
    if (!parts) return [];
    const username = parts.username ? `${parts.username}/` : "";
    return [`https://www.instagram.com/${username}${parts.kind}/${parts.code}/`];
  });
}

/** Direct embed of the post. embed.js only leaves its fallback link in this page. */
export function instagramFrameUrl(permalink: string) {
  const parts = permalinkParts(permalink);
  if (!parts) return null;
  const username = parts.username ? `${parts.username}/` : "";
  return `https://www.instagram.com/${username}${parts.kind}/${parts.code}/embed/captioned`;
}

/** Profile when the permalink includes a username, otherwise the post itself. */
export function instagramViewUrl(permalink: string) {
  const parts = permalinkParts(permalink);
  if (parts?.username) return `https://www.instagram.com/${parts.username}/`;
  return permalink;
}
