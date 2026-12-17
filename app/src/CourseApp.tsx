// Course shell, loaded as its own chunk. Owner: Majid.
import { App } from "./App";
import { CourseWorkspace } from "./CourseWorkspace";

export default function CourseApp() {
  return (
    <CourseWorkspace>
      <App />
    </CourseWorkspace>
  );
}
