type Concept = "scan" | "data" | "labels" | "bias" | "learn" | "evaluate" | "gate";

export function ConceptArt({ kind, open = false }: { kind: Concept; open?: boolean }) {
  return (
    <div className="concept-art" data-kind={kind} data-open={open} aria-hidden="true">
      <div className="concept-object"><i /><i /><i /><i /><i /><i /></div>
    </div>
  );
}
