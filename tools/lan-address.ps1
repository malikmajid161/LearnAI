# Prints the most likely Wi-Fi / hotspot IPv4 address of this laptop (one line), or nothing.
$ips = Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue |
  Where-Object {
    $_.IPAddress -match '^(192\.168\.|10\.|172\.(1[6-9]|2[0-9]|3[01])\.)' -and
    $_.InterfaceAlias -notmatch 'vEthernet|Loopback|VirtualBox|VMware|Bluetooth'
  } |
  Sort-Object @{ Expression = { if ($_.InterfaceAlias -match 'Wi-?Fi|Wireless|Local Area Connection\*') { 0 } else { 1 } } }
if ($ips) { ($ips | Select-Object -First 1).IPAddress }
