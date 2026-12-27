/**
 * Asks Unsplash to crop around the face it finds, so nobody loses the top of
 * their head in a tall or wide frame. Photos hosted anywhere else are used as
 * they are.
 */
export function portraitUrl(url: string, width: number, height: number): string {
  try {
    const photo = new URL(url);
    if (photo.hostname !== "images.unsplash.com") return url;
    const options = { w: width, h: height, fit: "crop", crop: "faces,top", q: 75, auto: "format" };
    for (const [key, value] of Object.entries(options)) photo.searchParams.set(key, String(value));
    return photo.toString();
  } catch {
    return url;
  }
}
