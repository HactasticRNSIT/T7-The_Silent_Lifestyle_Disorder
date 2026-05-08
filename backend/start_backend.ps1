# HealthSense AI Backend — Launch Script
Write-Host "Installing Python dependencies..." -ForegroundColor Cyan
pip install -r requirements.txt

Write-Host "`nStarting HealthSense AI Backend on http://localhost:5000" -ForegroundColor Green
python app.py
