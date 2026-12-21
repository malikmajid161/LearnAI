// Original 3D-style character artwork. This is an image, not an animated 3D mesh. Owner: Majid.
import cast from "./assets/discovery-cast.webp";
export function CastArt({
  character = "all",
  portrait = false,
}: {
  character?: "all" | "teacher" | "student" | "robot";
  portrait?: boolean;
}) {
  const column = character === "teacher" ? 0 : character === "student" ? 1 : 2;
  const view =
    character === "all"
      ? "0 0 1920 819"
      : portrait
        ? `${column * 640 + 80} 60 480 340`
        : `${column * 640} 0 640 819`;
  return (
    <svg viewBox={view} className="cast-art" aria-hidden="true">
      <image href={cast} width="1920" height="819" />
    </svg>
  );
}
