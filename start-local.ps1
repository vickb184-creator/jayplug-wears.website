# Start-local: tries npx http-server, falls back to python
$cwd = Get-Location
Write-Host "Starting local server for:" $cwd
# Try npx http-server first
try {
    Write-Host "Trying: npx http-server -p 8000 --host 0.0.0.0"
    Start-Process -NoNewWindow -FilePath "npx" -ArgumentList "http-server -c-1 -p 8000 --host 0.0.0.0" -WorkingDirectory $cwd
    Write-Host "HTTP server started on port 8000 (npx). Open http://localhost:8000"
    return
} catch {
    Write-Host "npx http-server not available, trying Python..."
}
# Fallback to Python built-in server
try {
    Write-Host "Starting: python -m http.server 8000"
    Start-Process -NoNewWindow -FilePath "python" -ArgumentList "-m http.server 8000" -WorkingDirectory $cwd
    Write-Host "Python server started on port 8000. Open http://localhost:8000"
    return
} catch {
    Write-Host "Could not start http server. Please run one of the commands manually:" -ForegroundColor Yellow
    Write-Host "  python -m http.server 8000"
    Write-Host "  npx http-server -c-1 -p 8000"
}
