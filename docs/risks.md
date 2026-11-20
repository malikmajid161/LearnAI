# Risks

Ordered by how much damage each could do. Each has a mitigation and an owner who watches it.

| # | Risk | Why it matters | Mitigation | Watch |
|---|---|---|---|---|
| 1 | **What lives on the server and where it is hosted (D21).** Everything is stored on a server and its contents are not decided | It decides the design of progress, access, training and the chatbot, and it holds minors' data. A late answer means a rewrite | Decide early. The apps talk to the server only through one API contract. Privacy check before choosing the host | Khuzaima |
| 2 | **Two competing rule files caused conflicts before.** Direct pushes to `main` made earlier work unmergeable | Lost time, unclear ownership | One `AGENTS.md`, protected `main`, pull requests only | Both |
| 3 | **Dependency between the two members.** Majid's lessons need widgets from Khuzaima; Khuzaima's lessons need the player from Majid | One person waits for the other | Plan the widget catalogue in Phase 1; lesson-specific widgets live in the lesson folder; `change-request` process | Both |
| 4 | **Rigged characters are harder than they look.** Photos did not work; drawn characters need real art and a rig | The "visual and interactive" promise depends on it | Test the rig with one lesson before committing; named parts so art can be swapped; build moves first with simple shapes | Majid |
| 5 | **Urdu narration quality (D3, D11).** Text-to-speech may sound wrong; Urdu technical terms need review | Students will not trust a lesson that sounds or reads wrong | Test engines on one paragraph and listen; one native reviewer; a glossary | Majid |
| 6 | **Lab hardware.** Intel i3, 4 GB, no GPU | Training and animation could be too slow | Small models, few epochs, SVG stage; measure early on a real machine | Majid |
| 7 | **Scope.** 27 lessons, two dashboards, training, chatbot, final project, two people | Cannot finish everything | The cut order in `roadmap.md`; one lesson at a time; the pilot sets the pace for real | Both |
| 8 | **No class for the pilot.** Success criteria 6 and 7 need real students | The committee asked for measurable evidence | Ask the supervisor for school access now; plan a small pilot early | Majid |
| 9 | **AI-written code nobody understands.** The viva requires each member to explain every line | Failing the viva | Owner reads every diff; the Builder writes "committee questions" per task; small pull requests | Both |
| 10 | **A fake AI result slips in.** A scripted animation that looks real | Breaks the core promise and the committee's trust | Acceptance tests compare model output with a reference; independent AI test checks it | Both |
| 11 | **Student data leaks.** Users are minors | Ethical and legal | Hashed codes, local-only storage, no third-party API with student data | Khuzaima |
| 12 | **Deadline unknown (D4).** | Every plan is a guess | Get the real date and next committee checkpoint | Majid |
| 13 | **The server is a single point of failure.** If it or the link is down, nobody can log in | A whole class loses its lesson | A reliability plan for the server (D21); a loaded lesson keeps playing and progress is queued and sent when the link returns (D23) | Both |

## What this plan does not do

- It does not promise the chatbot and text/image generation work offline (D8).
- It does not promise training speed on the lab PC before it has been measured.
- It does not assume the supervisor accepts the additions (codes, dashboards, 27 lessons) until told.
