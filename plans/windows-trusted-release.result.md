# Windows release trust preparation

Status: signing infrastructure prepared; actual trusted signing blocked on publisher credentials.
Owner: Majid. Date: 30 November 2026. PR #18.

Checked CurrentUser/LocalMachine code-signing certificate stores and GitHub secrets: no signing certificate or signing configuration available. No certificate was generated and no root store/security policy was changed.

Current Downloads LearnAI.exe SHA-256: `869056FB45DD5B77EC591FF662B81CA2EA61D8D592EC4FF2ACD53FEB41B6E59F`. Authenticode status: NotSigned. Defender antivirus/realtime protection enabled. Custom scan of this exact file completed: Operational events 1000/1001; no matching Get-MpThreatDetection record for the file. This is not a guarantee of absence of malware and does not override Smart App Control's publisher block.

Added a separate manual protected-environment signing workflow, temporary PFX import/cleanup, publicly trusted chain checks, Tauri SHA-256/timestamp signing and final app/installer signature checks. Unsigned preview artifact names now explicitly say Unsigned Preview. Actual certificate issuance, identity validation and signed build remain pending; no signed executable has been produced.

Verification: both PowerShell scripts parse successfully. Build script without credentials exits nonzero as required. Verifier rejects the current unsigned executable with NotSigned and exits nonzero. Real signing/timestamp/installer execution cannot be tested without a valid publisher certificate. No existing or acceptance test changed.

Next required external input: owner-controlled signing provider/certificate and private-key access, or an independently approved Store submission route. Do not put private keys/passwords in source or chat. Full setup/Store certification cannot be completed on the owner's behalf without account and identity steps.
