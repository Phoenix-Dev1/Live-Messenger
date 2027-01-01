export const IMAGE_HOSTS = [
  "res.cloudinary.com",
  "avatars.githubusercontent.com",
  "lh3.googleusercontent.com",
];

export const PLACEHOLDER_IMAGE = "/images/placeholder.jpg";

export const isAllowedImage = (src: unknown): src is string => {
  if (typeof src !== "string") return false;
  try {
    const url = new URL(src);
    return url.protocol === "https:" && IMAGE_HOSTS.includes(url.hostname);
  } catch {
    return false;
  }
};

/** next/image throws on hosts that aren't configured, which would take down the page. */
export const avatarSrc = (src?: string | null) =>
  isAllowedImage(src) ? src : PLACEHOLDER_IMAGE;
