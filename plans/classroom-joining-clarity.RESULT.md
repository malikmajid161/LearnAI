# Classroom joining clarity

Active builder: Khuzaima. Owner request: explain and clarify the real server-start,
teacher-login, class-creation and student-joining sequence in the interface.
Preserve existing accounts, authentication, class codes and student records.

Owner additions: teachers first choose their own Teacher ID and password; students
see teacher names found on the same Wi-Fi, choose a teacher, send a join request,
and gain access only after that teacher accepts. No placeholder teacher data or
automatic approval is shipped. User-facing wording and overview media omit the
word “Demo”; generated practice data remains honestly labelled as practice data.

Implemented:
- First-time teacher account creation, password confirmation and automatic entry
  into class creation only after the real bundled server starts successfully.
- A one-time, explicit local-host setup form for an older teacher account without
  a chosen ID. It requires confirmation and updates that same account; class IDs,
  registration codes and records remain intact. It is not an HTTP recovery API.
  Existing chosen teacher logins cannot be replaced by this setup command.
  No current user account was reset or given a password by the Builder.
- Teacher ID/password use the existing password hashing and lockout paths;
  passwords are not returned from setup or stored as plaintext. Legacy printed
  teacher login codes continue to work.
- Discovery collects multiple verified school servers; the named teacher picker
  reads actual teacher/school display names from those servers. No codes, PINs,
  student information or progress appear in the public directory.
- New registrations start pending, with backend-enforced teacher ownership and
  approval. Pending/rejected students cannot receive a course session. The student
  waits on a real authenticated status check and enters automatically after
  acceptance. Teachers can decline and later reconsider a request.
- Actual class code, copy control, joining instructions, acceptance requests and
  clear empty states. Optional teacher-issued student slips remain collapsed.
- English/Urdu and RTL guidance, including the Tutorial classroom instructions.

Validation:
- Makefile-equivalent `python tools/dev.py test`: 192 frontend, 13 training-service
  and 49 access-server tests passed. TypeScript and production build passed.
- `node --test tools/check-multiple-teachers.test.cjs`: two real HTTP/UDP loopback
  servers discovered and deduplicated; added to both desktop CI jobs.
- Actual Chrome at 360px en/ur, real isolated FastAPI on port 8117: chosen teacher
  account created, grade 10 class created, two real teacher records listed,
  student blocked while waiting, teacher Accept opened the student's course,
  teacher Decline blocked the other student, no page/console errors or overflow.
  Desktop host IPC and port forwarding were supplied by the browser harness;
  this does not establish physical two-laptop Wi-Fi interoperability.
- Overview video recaptured from working screens and regenerated with neutral
  learner wording; practice measurement predictions remain actual computations.

Not verified: a physical school Wi-Fi with two laptops, firewall/client-isolation
policies, classroom-scale load, or the i3/4GB target hardware. The host computer's
OS profile is trusted for local database maintenance and must belong to the
teacher; no unauthenticated remote teacher-creation endpoint was added.

Committee questions:
1. Is joining automatic? Discovery finds teachers automatically; students choose
   one, and only the owning teacher can approve their request.
2. Can changing the selected teacher bypass approval? No. The class code is bound
   to its actual teacher, and both ownership and student approval are checked by
   the server independently of the UI.
3. What happens to older records? Existing accounts remain approved, and a local
   teacher-login setup retains the original teacher/class identities and records.
