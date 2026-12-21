export const WARNING_LIMIT = 3;
export type FocusState = {
  warnings: number;
  away: boolean;
  submitted: boolean;
};
export function focusTransition(state: FocusState, event: "leave" | "return") {
  if (event === "return") return { ...state, away: false };
  if (state.away || state.submitted) return state;
  const warnings = Math.min(WARNING_LIMIT, state.warnings + 1);
  return { warnings, away: true, submitted: warnings >= WARNING_LIMIT };
}
