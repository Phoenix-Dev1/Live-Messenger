export const IMAGE_HOSTS = [
  "res.cloudinary.com",
  "avatars.githubusercontent.com",
  "lh3.googleusercontent.com",
];

/** next/image throws on any other host, which would take down the page. */
export const isAllowedImage = (src: unknown): src is string => {
  if (typeof src !== "string") return false;
  try {
    const url = new URL(src);
    return url.protocol === "https:" && IMAGE_HOSTS.includes(url.hostname);
  } catch {
    return false;
  }
};

export const UPLOAD_PRESET = "ctcojbf8";
