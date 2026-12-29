# Jalankan PowerShell ini dengan Run as Administrator pada komputer Host.
$RuleName = "PBD SMART SCHOOL Host LAN"
$Port = 47831
$Existing = Get-NetFirewallRule -DisplayName $RuleName -ErrorAction SilentlyContinue
if ($Existing) { Remove-NetFirewallRule -DisplayName $RuleName }
New-NetFirewallRule -DisplayName $RuleName `
  -Direction Inbound -Action Allow -Protocol TCP -LocalPort $Port `
  -Profile Private -Description "Akses PBD SMART SCHOOL hanya pada jaringan Private sekolah."
Write-Host "Aturan firewall PBD SMART SCHOOL dibuat untuk port $Port pada profil Private."
Write-Host "Jangan ubah profil menjadi Public dan jangan melakukan port forwarding ke internet."
