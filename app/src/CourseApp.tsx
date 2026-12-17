// Course shell, loaded as its own chunk. Owner: Majid.
import { App } from "./App";
import { CourseWorkspace } from "./CourseWorkspace";
import { RetakeGate } from "./features/assessment/RetakeNotice";

export default function CourseApp() {
  return (
    <CourseWorkspace>
      <RetakeGate>
        <App />
      </RetakeGate>
    </CourseWorkspace>
  );
}
