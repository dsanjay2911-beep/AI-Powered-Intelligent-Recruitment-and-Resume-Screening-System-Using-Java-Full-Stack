# TalentIQ AI — Train & Evaluate ML Classifier
$root = Resolve-Path (Join-Path $PSScriptRoot "..\..")
Set-Location "$root\ai-service"

Write-Host "Step 1: Preparing synthetic academic dataset..." -ForegroundColor Cyan
python training/prepare_dataset.py

Write-Host "Step 2: Training TF-IDF + Logistic Regression classifier..." -ForegroundColor Cyan
python training/train_model.py

Write-Host "Step 3: Printing evaluation summary..." -ForegroundColor Cyan
python training/evaluate_model.py
