export type InstagramPost = {
  id: string;
  caption: string | null;
  imageUrl: string;
  permalink: string;
};

export type InstagramFeed = {
  profileUrl: string | null;
  posts: InstagramPost[];
};

const emptyFeed: InstagramFeed = { profileUrl: null, posts: [] };
const revalidate = 3600;

type MediaItem = {
  id?: string;
  caption?: string;
  media_type?: string;
  media_url?: string;
  thumbnail_url?: string;
  permalink?: string;
};

type MediaResponse = {
  data?: MediaItem[];
};

type ProfileResponse = {
  username?: string;
};

function imageUrl(item: MediaItem) {
  if (item.media_type === "VIDEO") return item.thumbnail_url;
  return item.media_url || item.thumbnail_url;
}

export async function listInstagramPosts(): Promise<InstagramFeed> {
  const token = process.env.INSTAGRAM_ACCESS_TOKEN;
  if (!token) return emptyFeed;

  const mediaUrl = new URL("https://graph.instagram.com/me/media");
  mediaUrl.searchParams.set(
    "fields",
    "id,caption,media_type,media_url,thumbnail_url,permalink,timestamp",
  );
  mediaUrl.searchParams.set("limit", "6");
  mediaUrl.searchParams.set("access_token", token);

  const profileUrl = new URL("https://graph.instagram.com/me");
  profileUrl.searchParams.set("fields", "username");
  profileUrl.searchParams.set("access_token", token);

  try {
    const [mediaResponse, profileResponse] = await Promise.all([
      fetch(mediaUrl, { next: { revalidate } }),
      fetch(profileUrl, { next: { revalidate } }),
    ]);

    if (!mediaResponse.ok) return emptyFeed;

    const media = (await mediaResponse.json()) as MediaResponse;
    if (!Array.isArray(media.data)) return emptyFeed;

    const posts = media.data.flatMap((item) => {
      const src = imageUrl(item);
      if (!item.id || !src || !item.permalink) return [];
      return [
        {
          id: item.id,
          caption: item.caption?.trim() || null,
          imageUrl: src,
          permalink: item.permalink,
        },
      ];
    });

    let profile: string | null = null;
    if (profileResponse.ok) {
      const profileBody = (await profileResponse.json()) as ProfileResponse;
      if (profileBody.username) {
        profile = `https://www.instagram.com/${profileBody.username}/`;
      }
    }

    return { profileUrl: profile, posts };
  } catch {
    return emptyFeed;
  }
}
