import { plainText } from "./auth/profile";

const hosts = {
  telegram: ["t.me", "telegram.me"],
  whatsapp: ["wa.me", "chat.whatsapp.com"],
  discord: ["discord.gg", "discord.com"],
} as const;

export type GroupLinkKind = keyof typeof hosts;

/** Empty input is allowed. Any other value must be an https link on an expected host. */
export function groupLink(
  value: string,
  kind: GroupLinkKind,
): { url: string | null } | { error: "invalid" } {
  const cleaned = plainText(value, 200);
  if (!cleaned) return { url: null };

  let url: URL;
  try {
    url = new URL(cleaned);
  } catch {
    return { error: "invalid" };
  }

  const host = url.hostname.toLowerCase().replace(/^www\./, "");
  if (url.protocol !== "https:" || url.username || url.password) {
    return { error: "invalid" };
  }
  if (!hosts[kind].some((allowed) => host === allowed)) {
    return { error: "invalid" };
  }
  return { url: url.toString() };
}

export function displayGroupLink(value: string | null, kind: GroupLinkKind) {
  if (!value) return null;
  const parsed = groupLink(value, kind);
  return "url" in parsed ? parsed.url : null;
}
