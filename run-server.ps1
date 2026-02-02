# run-server.ps1
# Sets PYTHONPATH to ops-service and starts uvicorn using the venv python.
# Usage: .\run-server.ps1

# optional: change port if 8000 is in use
$PORT = 8000

# if port is in use, show the process and ask user to stop it
$inUse = Test-NetConnection -ComputerName 127.0.0.1 -Port $PORT
if (-not $inUse.TcpTestSucceeded) {
  Write-Output "Port $PORT is free. Starting server..."
} else {
  Write-Output "Port $PORT is in use. Showing listening process:"
  netstat -ano | Select-String ":$PORT\s"
  Write-Output "If you want to free the port, stop the process shown above, or change $PORT in this script."
}

# set PYTHONPATH and start server
$env:PYTHONPATH = Join-Path (Get-Location) "ops-service"
Write-Output "PYTHONPATH set to $env:PYTHONPATH"
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port $PORT --log-level info
