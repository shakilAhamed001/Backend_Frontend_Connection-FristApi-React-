$ErrorActionPreference = 'Stop'
$api = 'http://localhost:8000/api'
$origin = 'http://localhost:5173'

Write-Host 'Running preflight OPTIONS test...'
try {
    $options = Invoke-WebRequest -Method Options -Uri "$api/todos" -Headers @{ Origin = $origin; 'Access-Control-Request-Method' = 'POST'; 'Access-Control-Request-Headers' = 'content-type' } -UseBasicParsing
    $status = $options.StatusCode
} catch {
    Write-Host "Preflight failed: $_"
    exit 2
}
Write-Host "Preflight OK: $status"

Write-Host 'Creating todo...'
$payload = @{ title = 'Automated test todo'; description = 'Created by test script'; deadline = '2025-12-31T12:00:00' } | ConvertTo-Json
try {
    $resp = Invoke-WebRequest -Method Post -Uri "$api/todos" -Headers @{ Origin = $origin; 'Content-Type' = 'application/json' } -Body $payload -UseBasicParsing
    $status = $resp.StatusCode
} catch {
    Write-Host "Create failed: $_"
    if ($_.Exception.Response) { Write-Host $_.Exception.Response.Content.ReadAsStringAsync() }
    exit 3
}
if ($status -ne 201) { Write-Host "Create failed status $status"; exit 3 }
$body = $resp.Content | ConvertFrom-Json
$id = $body.id
if (-not $id) { Write-Host 'No id in response'; $body; exit 4 }
Write-Host "Created todo id: $id"

Write-Host 'Verifying todo exists via GET...'
$listResp = Invoke-WebRequest -Uri "$api/todos" -UseBasicParsing
$listObj = $listResp.Content | ConvertFrom-Json
$exists = $false
foreach ($t in $listObj) { if ($t.id -eq $id) { $exists = $true; break } }
if ($exists) { Write-Host 'Verification succeeded'; exit 0 } else { Write-Host 'Todo not found in list'; $listObj; exit 6 }
