// Brand logo implementation. Owner: Majid.
import wordmark from "./assets/brand/learnai-wordmark.webp";
import strings from "./shell-strings.json";
/** Brand Logo at this module boundary. */
export function BrandLogo() {
  return (
    <img
      className="brand-wordmark"
      src={wordmark}
      alt={strings.brand.en}
      width="166"
      height="56"
    />
  );
}
