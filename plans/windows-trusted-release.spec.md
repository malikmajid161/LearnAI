# Publisher-signed Windows release

Status: owner-authorized preparation, 30 November 2026. Owner: Majid.
Branch build/cleanup-01, PR #18. User requests trusted distribution on other PCs and virus checking.

Add a separate manual signed-release workflow using protected publisher-certificate secrets. Require an existing publicly trusted code-signing certificate/private key; never manufacture publisher trust with a self-signed certificate or install a new root certificate. Sign the embedded executable and NSIS installer through Tauri's signing configuration, timestamp signatures, and reject missing/invalid/untimestamped final signatures before artifact upload. Keep preview artifacts clearly marked unsigned. Never disable Windows protection or claim universal acceptance.

Check the current Downloads executable hash/signature and run a local Defender custom scan. Report only observed results; an antivirus scan is not a guarantee of absence of malware. Do not upload the executable to a third-party scanner without an explicit request.

Paths: desktop signing/verification scripts, signed Windows workflow, preview artifact labels and documentation. No contracts, acceptance tests or Khuzaima features. Verify PowerShell parsing, missing-credential refusal and unsigned-file rejection. A successful signing run remains blocked until owner publisher validation and certificate access exist.
