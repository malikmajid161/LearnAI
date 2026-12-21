// Places the current account controls in the active page header. Owner: Majid.
import { createContext, useContext, type ReactNode } from "react";
export const TeacherCourseReturnContext = createContext<(() => void) | null>(null);
export const HeaderAccountContext = createContext<ReactNode>(null);
export function HeaderAccount() {
  return useContext(HeaderAccountContext);
}
