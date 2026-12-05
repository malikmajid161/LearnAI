# Windows distribution and publisher trust

The current development executable is unsigned. It is not a verified publisher release. Smart App Control may block it. Do not disable Windows security or install a self-signed root certificate as a distribution workaround.

The **Verified signed Windows release** workflow is separate from preview builds. It accepts a publicly trusted, exportable code-signing PFX through the protected GitHub `windows-signing` environment secrets `LEARN_AI_CERTIFICATE_PFX_BASE64` and `LEARN_AI_CERTIFICATE_PASSWORD`. Never commit these or paste them into chat. The publisher must obtain the certificate and complete provider identity verification. Hardware/cloud-managed keys need their provider integration rather than exporting an unavailable private key.

The build rejects missing credentials, self-signed certificates and certificates whose chain does not validate against the clean runner trust store. Tauri signs the app and installer using SHA-256 with an RFC3161 timestamp. Final files must have Valid Authenticode signatures and timestamp certificates before upload. Temporary certificate/config files and imported certificates are removed after the job. Secrets must be scoped to an owner-controlled protected environment and never run on unreviewed code.

Publisher verification and certificate access are currently absent, so no trusted signing has occurred. Certificate trust does not guarantee acceptance by every school policy or antivirus product. Compatibility testing, signed updates and installation testing remain separate release checks.

Microsoft references: [Smart App Control signing](https://learn.microsoft.com/en-us/windows/apps/develop/smart-app-control/code-signing-for-smart-app-control), [Windows signing options](https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/code-signing-options). Microsoft Store MSIX certification is another distribution route; the Store signs accepted packages. This project has not been submitted or certified.
