# Public mobile and laptop web learning

Active builder: Majid. Owner request, 20 December 2026: provide a permanent shareable web link that works while their computer is unavailable, with mobile learning and the browser model workspace on laptops.

Implement a public web build with one-click local learner entry, English/Urdu, ordinary lesson/quiz progression, device-local progress/datasets and clear school-server boundaries. Preserve desktop authentication, school records, teacher permissions and existing engine behavior. No student records, API keys or QA fixtures may be published. Include the three attributed public practice datasets so local browser labs do not depend on a teacher PC. Improve mobile browser sizing and verify 390px/desktop layouts and actual lesson playback.

Publish the static build through Sites with HTTPS. GitHub Pages inherited an unreachable pre-existing account custom domain, so preserve that domain and use the independent Sites URL. Add CI checks/artifacts for the public browser build. Verify frontend/typecheck/build checks, account isolation and the live public URL before delivery. School administration and optional Groq features continue to use their authenticated school server; no server credential may be embedded in browser assets.

Additional owner requests: publish Windows installer and portable download buttons through the website; keep the mobile screen compact with minimal vertical scrolling. Implemented version 0.3.5 download links, a compact launch/download page and expandable secondary information. Public audio uses immutable GitHub-hosted recordings; desktop recordings remain bundled. Verification and deployment procedure are in docs/public-web.md.

Owner correction: keep the original app shell. Scoped numeric-lab measurement cards, local next-step hints, Done scrolling after results, and content-sized Ask Robo were requested separately. Active builder: Majid.

Final owner clarification: only opening the web link shows Download for Windows / Continue on browser. Continue opens the pre-web PR #91 sign-in/app, while the EXE opens directly as before. Add requested chapter-card colours and topic icons without moving navigation or changing unlocks. Verify builder/training source against PR #91; private device-local data must not be embedded in public deployment.

Follow-up owner request: add breathing room and an explicit empty picture move target to full category cards, local success/error feedback and reliable internal move handling. Keep every stored example; reduce only preview count. Test storage failure to prevent false move confirmations.

Owner-reported student failure: screenshot showed a remote class code entered into localhost:4330 offline registration, and the teacher class had joining closed. Route students through school selection first; retain explicit offline support, make Find my school visible, show browser school links beside teacher invitations, and preserve the server registration/approval policy. Owner also requested deleting old GitHub releases after the corrected release assets pass verification.
