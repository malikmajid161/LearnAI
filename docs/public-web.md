# Public web learning and Windows download

The browser build uses the same course, activities, quizzes and local training workers as the desktop app. `npm run build:web --workspace @learnai/desktop` selects the public mode; `npm run build --workspace @learnai/desktop` keeps the existing desktop/school sign-in flow.

The web link first offers exactly Download for Windows and Continue on browser. Continue opens the original PR #91 class sign-in screen with Student/Teacher roles and the robot panel. An optional Learn without signing in action starts public learning. The EXE bypasses the web chooser entirely. Public learners can start without an account. Their local progress and IndexedDB datasets use a separate public-learner namespace. This session grants no school-server identity or teacher permissions; desktop builds reject it. Progress stays in the same browser on the same device and does not automatically transfer to another phone or laptop.

The website provides a compact two-action launch/download page. Opening LearnAI preserves the original app navigation, chapter tabs and lesson controls. The numeric lab has clearer measurement cards, and Ask Robo sizes to its conversation instead of filling the screen. Lab hints appear beside the relevant controls; Done returns to the workspace top without discarding results. English and Urdu remain available. The site includes all original rows of the attributed Iris, Seeds and Yacht public datasets for local browser experiments.

## Hosting

Sites project: `appgprj_6b2781a8a92081918242cc23e9b95e58`.
Deployment checkout: `Desktop/fyp/.web-deployment/learnai-publish`.
The `.openai/hosting.json` in that checkout declares `dist` as the static output. Rebuild the public app, copy app/dist into that deployment checkout, then use the Sites source helper and native save/deploy tools. Credentials stay in session memory, never in this repository.

Public narration references immutable files in this public GitHub repository at the build's Git revision. Push the source revision before publishing a new public build. Desktop builds retain their bundled local recordings. This keeps the static web deployment small while retaining English/Urdu recordings without a teacher PC.

GitHub Pages inherited the owner's unreachable existing custom domain. The temporary empty project Pages configuration was removed; the account's existing domain was preserved. Public build CI produces a downloadable web artifact, while Sites serves the website independently.

## Windows files

The website offers versioned direct downloads from GitHub Releases: the Windows installer and portable LearnAI.exe. Version 0.3.5 includes these browser/mobile improvements. The release also carries latest.yml, the installer blockmap, a portable update manifest and checksums for existing app update flows.

Shared school records, teacher administration and optional Groq calls require the authenticated school server. The public website contains no school database, API key, private student records or disposable QA account.

## Verification

229 frontend tests pass, including public-session isolation, rejecting school credentials on public learners, rejecting public learners in desktop builds, and complete usable public datasets. Desktop typecheck, desktop build and public build pass. A 390x844 browser check confirmed that both welcome languages fit one screen with no horizontal overflow; the Urdu lesson stage/captions remain usable (before the requested app-shell restoration). The laptop browser imported all 308 Yacht rows and computed MAE 7.8399 and R² 0.6259 locally. Public English and Urdu audio URLs returned HTTP 200 with audio/mpeg. Windows installer and portable builds succeeded. Physical iOS/Android device testing and school Wi-Fi testing remain outside this recorded browser check.

Follow-up UI verification: Ask Robo was checked at desktop and 390x844 mobile size with a submitted question; its composer remains visible and the previous empty vertical area is removed. Typecheck and 229 existing frontend tests pass after the UI corrections.

Owner reference clarified: the interface immediately after PR #91 is the baseline. The web chooser does not replace that sign-in screen. Chapter cards received requested topic colours/icons without layout or progression changes. Datasets and training records remain scoped to their existing device/browser/account; publishing the website never copies private desktop records into public assets.

GitHub Pages: public-learning-checks.yml builds and uploads the static app on main, then deploy-pages publishes the github-pages environment with a short-lived OIDC token. The project Pages configuration uses workflow builds. The account-level legacy custom domain must be resolved separately with owner authorization before the default GitHub link stops inheriting its redirect.

Picture categories now keep six preview thumbnails plus a dedicated empty move area; all examples remain available in Manage. Internal drags use move semantics even over the file upload control, highlight the receiving category and confirm saved moves locally. Upload warnings/storage errors stay beside the relevant category. Failed saves preserve the original label and never claim success.
The owner authorized removal of the inactive uosssakaser.me account Pages domain; GitHub now reports https://malikmajid161.github.io/LearnAI/ with HTTPS enforced.

The picture move area also accepts a selected thumbnail by click/tap/keyboard. Completion feedback appears directly below that area and scrolls only as far as necessary to become visible. An isolated browser preview confirmed a saved Circles→Squares move updated counts to 29/31 and highlighted the moved picture. Automated event tests cover move-through-upload semantics, storage failure and keyboard selection.

Student connection correction: the student entry starts with school selection in both browser and desktop. Offline local accounts require the explicit offline option. Find my school / teacher remains visible when returning from offline mode. Browser users can search an HTTPS school address or open the teacher-hosted LAN school page directly; an HTTPS static site does not attempt blocked HTTP fetches. Teacher class invitations expose shareable LAN URLs and exclude loopback. Closed joining remains enforced; the teacher must choose Open joining before new students can request access.
