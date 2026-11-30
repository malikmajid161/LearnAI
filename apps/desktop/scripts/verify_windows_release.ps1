# Rejects unsigned, invalid or untimestamped Windows release files. Owner: Majid.
param([Parameter(Mandatory=$true)][string[]]$Paths)
$ErrorActionPreference='Stop'
$report=@()
foreach($path in $Paths) {
 $file=Get-Item -LiteralPath $path
 $signature=Get-AuthenticodeSignature -LiteralPath $file.FullName
 if($signature.Status -ne 'Valid') {throw "Release rejected: $($file.Name) has signature status $($signature.Status)."}
 if(!$signature.TimeStamperCertificate) {throw "Release rejected: $($file.Name) has no trusted timestamp."}
 $report+=[PSCustomObject]@{
  file=$file.Name
  sha256=(Get-FileHash -LiteralPath $file.FullName -Algorithm SHA256).Hash
  publisher=$signature.SignerCertificate.Subject
  signature='Valid'
  timestamped=$true
 }
}
$report | ConvertTo-Json -Depth 3
