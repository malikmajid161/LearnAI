// Scene icon implementation. Owner: Majid.
export function SceneIcon({
  name,
}: {
  name: "text" | "image" | "audio" | "numbers";
}) {
  const paths = {
    text: "M4 5h16M12 5v14M8 19h8",
    image: "M4 4h16v16H4zM4 16l5-5 4 4 3-3 4 4M15 8h.01",
    audio: "M4 10v4M8 6v12M12 3v18M16 6v12M20 10v4",
    numbers: "M4 4h16v16H4zM4 10h16M10 4v16M14 14h3M14 17h3",
  };
  return (
    <span className="c2-scene-icon">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d={paths[name]} />
      </svg>
    </span>
  );
}
