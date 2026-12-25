import { labels } from "../src/models/catalog.ts";
export function validLogo(brand: unknown, image: unknown) {
  return (
    typeof brand === "string" &&
    labels.includes(brand) &&
    (image === null ||
      (typeof image === "string" &&
        image.length <= 64000 &&
        /^data:image\/(webp|png);base64,[a-zA-Z0-9+/]+={0,2}$/.test(image)))
  );
}
