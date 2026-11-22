import wordmark from "./assets/brand/learnai-wordmark.png";
import strings from "./shell-strings.json";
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
