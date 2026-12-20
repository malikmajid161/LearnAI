# Remember the selected teacher

Active builder: Majid. Owner request: on later days, reconnect to the previously chosen teacher automatically and show student sign-in; load the existing progress after authentication.

Persist only the public teacher identity and server address on each lab computer. Validate the saved address against the teacher ID, rediscover that same ID after an address change, retry when the teacher starts later, and retain explicit teacher switching. Never silently select another teacher or save student passwords. Existing server-side sign-in and progress merge remain authoritative.

Validation: 200 frontend tests passed, including remembered selection across sessions, address changes with another teacher at the old IP, late server startup/retry, explicit switching, cancelled discovery, and progress restore on a fresh computer. TypeScript and production build passed; portable 0.3.4 built. A disposable real FastAPI server and two browser sessions verified initial selection, automatic reconnect in a new session and saved-lesson restoration after sign-in. No physical two-PC Wi-Fi test performed.
