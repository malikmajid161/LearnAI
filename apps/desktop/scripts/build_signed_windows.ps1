# Builds signed Windows releases using an owner's publicly trusted certificate. Owner: Majid.
$ErrorActionPreference='Stop'
if(!$env:LEARN_AI_CERTIFICATE_PFX_BASE64 -or !$env:LEARN_AI_CERTIFICATE_PASSWORD) {
 throw 'Trusted signing is not configured. Supply the publisher certificate through protected GitHub environment secrets; unsigned release refused.'
}
$pfx=Join-Path $env:RUNNER_TEMP 'learnai-signing.pfx'
$config=Join-Path $env:RUNNER_TEMP 'learnai-signing-config.json'
$imported=$null
try {
 [IO.File]::WriteAllBytes($pfx,[Convert]::FromBase64String($env:LEARN_AI_CERTIFICATE_PFX_BASE64))
 $password=ConvertTo-SecureString $env:LEARN_AI_CERTIFICATE_PASSWORD -AsPlainText -Force
 $imported=Import-PfxCertificate -FilePath $pfx -CertStoreLocation Cert:\CurrentUser\My -Password $password
 $cert=@($imported | Where-Object {$_.HasPrivateKey -and ($_.EnhancedKeyUsageList.ObjectId -contains '1.3.6.1.5.5.7.3.3')})
 if($cert.Count -ne 1) {throw 'Expected exactly one private-key code-signing certificate.'}
 if($cert[0].Subject -eq $cert[0].Issuer) {throw 'Self-signed certificates are not accepted for this public release.'}
 $chain=New-Object System.Security.Cryptography.X509Certificates.X509Chain
 $chain.ChainPolicy.RevocationMode='Online'
 if(!$chain.Build($cert[0])) {throw 'Publisher certificate does not validate to the runner public trust store.'}
 $overlay=@{bundle=@{windows=@{certificateThumbprint=$cert[0].Thumbprint;digestAlgorithm='sha256';timestampUrl='http://timestamp.digicert.com';tsp=$true}}}
 [IO.File]::WriteAllText($config,($overlay | ConvertTo-Json -Depth 6),(New-Object Text.UTF8Encoding $false))
 & npm.cmd run desktop:build --workspace '@learnai/desktop' -- --config $config
 if($LASTEXITCODE -ne 0) {throw 'Signed native build failed.'}
 $repoRoot=[IO.Path]::GetFullPath((Join-Path $PSScriptRoot '../../..'))
 $paths=@((Join-Path $repoRoot 'apps/desktop/src-tauri/target/release/learnai-desktop.exe'))
 $paths+=@(Get-ChildItem -LiteralPath (Join-Path $repoRoot 'apps/desktop/src-tauri/target/release/bundle/nsis') -Filter '*.exe' | ForEach-Object FullName)
 if($paths.Count -lt 2) {throw 'Signed installer missing.'}
 & (Join-Path $PSScriptRoot 'verify_windows_release.ps1') -Paths $paths
} finally {
 foreach($certificate in @($imported)) {if($certificate) {Remove-Item -LiteralPath "Cert:\CurrentUser\My\$($certificate.Thumbprint)" -ErrorAction SilentlyContinue}}
 Remove-Item -LiteralPath $pfx,$config -ErrorAction SilentlyContinue
}
