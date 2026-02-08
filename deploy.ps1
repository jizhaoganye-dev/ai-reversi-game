# =============================================================================
# AI Reversi Game — Deploy Script
# =============================================================================
$ErrorActionPreference = "Continue"
$REPO_NAME = "ai-reversi-game"
$GH_USER = "jizhaoganye-dev"

Write-Host "`n=== AI Reversi Game — Deploy ===" -ForegroundColor Cyan

# Clear proxy
$env:http_proxy = ""; $env:https_proxy = ""; $env:HTTP_PROXY = ""; $env:HTTPS_PROXY = ""
git config --global --unset http.proxy 2>$null
git config --global --unset https.proxy 2>$null

# Step 1: Create GitHub repo if not exists
Write-Host "`n[1/4] Creating GitHub repository..." -ForegroundColor Yellow
gh repo create "$GH_USER/$REPO_NAME" --public --description "AI Reversi - Minimax + Alpha-Beta Pruning" 2>$null
if ($LASTEXITCODE -eq 0) {
    Write-Host "[OK] Repository created" -ForegroundColor Green
} else {
    Write-Host "[INFO] Repository may already exist" -ForegroundColor Gray
}

# Step 2: Initialize git and push
Write-Host "`n[2/4] Pushing to GitHub..." -ForegroundColor Yellow
git init 2>$null
git add -A
git commit -m "Initial commit: AI Reversi with Minimax + Alpha-Beta Pruning" 2>$null

$token = gh auth token 2>$null
if ($token) {
    git remote remove origin 2>$null
    git remote add origin "https://${token}@github.com/${GH_USER}/${REPO_NAME}.git" 2>$null
    git branch -M main
    git push -u origin main --force 2>&1
    git remote set-url origin "https://github.com/${GH_USER}/${REPO_NAME}.git" 2>$null
}

if ($LASTEXITCODE -eq 0) {
    Write-Host "[OK] GitHub push successful!" -ForegroundColor Green
} else {
    Write-Host "[WARN] Push may have failed" -ForegroundColor Yellow
}

# Step 3: Install dependencies
Write-Host "`n[3/4] Installing dependencies..." -ForegroundColor Yellow
npm install 2>&1

# Step 4: Deploy to Vercel
Write-Host "`n[4/4] Deploying to Vercel..." -ForegroundColor Yellow
$vercelCmd = Get-Command vercel -ErrorAction SilentlyContinue
if ($vercelCmd) {
    vercel --prod --yes 2>&1
} else {
    npx vercel --prod --yes 2>&1
}

Write-Host "`n=== Deploy Complete ===" -ForegroundColor Cyan
Write-Host "GitHub: https://github.com/$GH_USER/$REPO_NAME" -ForegroundColor White
git log --oneline -3
