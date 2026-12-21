# Windows installer artifact download

Status: environment/network failure after two attempts; no third retry.
Task: cleanup-01, desktop native verification.

Build itself passed: Windows desktop installer run 45688920546. Artifact 15058766738 exists, size 333948826 bytes. A later installer run 45689111674 also passed. This does not establish local installation or execution.

Command, twice:
```text
gh run download 45688920546 --dir <local deliverables folder>
```
Attempt 1 ended with `net/http: TLS handshake timeout` at the artifact storage endpoint. The full signed URL is deliberately excluded from this public report. Attempt 2 ended with:
```text
error writing zip archive: read tcp [local address omitted]->20.209.113.193:443: wsarecv: An existing connection was forcibly closed by the remote host.
```
This is explicitly a redacted error excerpt, not unedited full output. No downloaded installer exists in the requested output folder. No source fix was attempted because the failures were transfers, not compilation errors. Native runtime/installation checks remain pending. Need: a successful owner download of the PR artifact or a working transfer path. Continue independent lesson planning and web verification; do not claim native success.
