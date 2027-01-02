# Proposed SRS amendments (not approved)

How these are handled: the locked SRDS of 26 November 2026 stays as Version 1.0 and is never edited in place. Each change below keeps the locked wording, the current behaviour, the reason and the date, so the committee can see what changed during building and why. Approved items become Revision 1.1 with their approval date; rejected items are fixed in the code instead.

The locked SRDS (26 November 2026) is unchanged by this file. Each item below is a proposal that needs approval from the supervisor (Dr. Jamal Hussain Shah) and agreement from both team members before the SRDS is revised. Until then the locked text stays the baseline, and the app must not be described as meeting it where it differs.

## A-001 — FR-LNG-003: language of chapter assessments

- Locked text: chapter assessments are presented in English.
- Current behaviour: assessments follow the interface language (English or Urdu).
- Proposal: chapter assessments are available in both English and Urdu, following the learner's interface language.
- Reason (from the project owner, 2 January 2027): learners should be able to take assessments in either language.
- Consequences if approved:
  - Every assessment question, option and explanation needs an Urdu version that a native speaker has reviewed. The Urdu text written so far has not been reviewed.
  - The question-bank checks must cover both languages.
  - Result and progress records should store which language each attempt used.
- Status: proposed by the project owner. Not yet discussed with the supervisor or the other team member. The code is not changed by this proposal.

## A-002 — FR-ACT-009: scripted story outcomes

- Locked text: every prediction, score, accuracy value and error shown to a student shall be produced by the real model or calculation for the current inputs. Narration and scripted demonstrations shall not contain fixed AI results.
- Current behaviour (audited 2 January 2027): interactive activities compute their results. The Lesson 1.1 and 1.2 stories still decide in advance what a character's phone answers (for example "Robo: match"). Invented confidences such as "94% sure" were removed, and a test now fails if one returns. Stories in Lessons 4.1 and 4.2 show arithmetic on counts drawn on screen.
- Proposal: keep the first sentence for every interactive activity and worked calculation. Replace the second sentence with: a narrated story may show an illustrative outcome, clearly presented as a story, but shall not present an invented score, accuracy or confidence as a model result. Arithmetic on values shown on screen is allowed.
- Reason (from the project owner, 2 January 2027): a story character's phone cannot run the real recogniser; the real recogniser is taught in the hands-on activity.
- Consequences if approved: the guard test stays as the evidence. If not approved, the stories need the real recogniser behind each outcome, which means building measurements for each story scene.
- Status: proposed by the project owner. Not yet discussed with the supervisor or the other team member.

## A-003 — FR-LNG-002: Urdu text style

- Locked text: Urdu text is shown in the Nastaliq style.
- Current behaviour: the bundled Urdu font is Naskh. Latin text uses system fonts.
- Proposal: accept Naskh for all Urdu text in the first release, and treat Nastaliq as future work.
- Reason (from the project owner's standing rule, no new fonts or packages): a Nastaliq font needs a licensed font file, which adds size and loading time.
- Consequences if approved: the requirement text changes; no code changes. If not approved, a licensed Nastaliq font must be added and checked for load time and readability at phone size.
- Status: proposed. Not yet discussed with the supervisor or the other team member. The project owner can withdraw it.


## A-004 — FR-ACT-006: inputs kept between demonstration and practice

- Locked text: the system shall retain relevant inputs when moving from a guided demonstration to student practice, and record completion according to the activity criteria.
- Current behaviour (checked in the running public build, 2 January 2027, Lesson 4.3): on the Activity page each scene starts from its own fixed setting. A student sets the nearby-readings value to 9, moves to another scene and back, and the value is 3 again. The separate "Check a watering rule on fresh records" practice starts from its own fixed baseline (1), whatever the student chose before. Completion is recorded separately and works.
- Why it is built this way: the practice task compares a change against a known starting value ("before"), so a carried-over input would change what the student is asked to predict.
- Proposal: read "retain relevant inputs" as "the practice starts from the same baseline that the demonstration ended on, and the student's own changes inside one scene are kept while that scene stays open". A student's last value is not carried across scenes or into the prediction task.
- Consequences if approved: requirement text changes; no code changes. If not approved, each scene must remember the student's last value for the session and the practice must start from it, and the "before" value of the prediction task has to be redefined.
- Status: proposed. Not yet discussed with the supervisor or the other team member.
