# Plate.js Import Migration Script
# This script migrates @udecode/plate imports to platejs imports

Write-Host "Starting Plate.js import migration..." -ForegroundColor Green

# Define the base directory
$baseDir = "e:\Working\RMF\2.0\03.sourcecodes\saas\gsn\packages\editor\src"

# Check if directory exists
if (-not (Test-Path $baseDir)) {
    Write-Host "Error: Directory $baseDir not found!" -ForegroundColor Red
    exit 1
}

# Define replacement mappings
$replacements = @{
    "@udecode/plate/react" = "platejs/react"
    "@udecode/plate-ai/react" = "platejs/react"
    "@udecode/plate-alignment/react" = "platejs/react"
    "@udecode/plate-autoformat/react" = "platejs/react"
    "@udecode/plate-basic-marks/react" = "platejs/react"
    "@udecode/plate-block-quote/react" = "platejs/react"
    "@udecode/plate-break/react" = "platejs/react"
    "@udecode/plate-callout/react" = "platejs/react"
    "@udecode/plate-caption/react" = "platejs/react"
    "@udecode/plate-code-block/react" = "platejs/react"
    "@udecode/plate-combobox/react" = "platejs/react"
    "@udecode/plate-comments/react" = "platejs/react"
    "@udecode/plate-common/react" = "platejs/react"
    "@udecode/plate-date/react" = "platejs/react"
    "@udecode/plate-dnd/react" = "platejs/react"
    "@udecode/plate-emoji/react" = "platejs/react"
    "@udecode/plate-excalidraw/react" = "platejs/react"
    "@udecode/plate-find-replace/react" = "platejs/react"
    "@udecode/plate-floating/react" = "platejs/react"
    "@udecode/plate-font/react" = "platejs/react"
    "@udecode/plate-heading/react" = "platejs/react"
    "@udecode/plate-highlight/react" = "platejs/react"
    "@udecode/plate-horizontal-rule/react" = "platejs/react"
    "@udecode/plate-indent/react" = "platejs/react"
    "@udecode/plate-indent-list/react" = "platejs/react"
    "@udecode/plate-kbd/react" = "platejs/react"
    "@udecode/plate-layout/react" = "platejs/react"
    "@udecode/plate-line-height/react" = "platejs/react"
    "@udecode/plate-link/react" = "platejs/react"
    "@udecode/plate-list/react" = "platejs/react"
    "@udecode/plate-markdown/react" = "platejs/react"
    "@udecode/plate-math/react" = "platejs/react"
    "@udecode/plate-media/react" = "platejs/react"
    "@udecode/plate-mention/react" = "platejs/react"
    "@udecode/plate-node-id/react" = "platejs/react"
    "@udecode/plate-normalizers/react" = "platejs/react"
    "@udecode/plate-reset-node/react" = "platejs/react"
    "@udecode/plate-resizable/react" = "platejs/react"
    "@udecode/plate-select/react" = "platejs/react"
    "@udecode/plate-selection/react" = "platejs/react"
    "@udecode/plate-serializer-csv/react" = "platejs/react"
    "@udecode/plate-serializer-docx/react" = "platejs/react"
    "@udecode/plate-serializer-html/react" = "platejs/react"
    "@udecode/plate-serializer-md/react" = "platejs/react"
    "@udecode/plate-slash-command/react" = "platejs/react"
    "@udecode/plate-suggestion/react" = "platejs/react"
    "@udecode/plate-table/react" = "platejs/react"
    "@udecode/plate-tag/react" = "platejs/react"
    "@udecode/plate-toggle/react" = "platejs/react"
    "@udecode/plate-trailing-block/react" = "platejs/react"
    "@udecode/plate-utils/react" = "platejs/react"
    
    # Non-react imports
    "@udecode/plate-ai" = "platejs/react"
    "@udecode/plate-alignment" = "platejs/react"
    "@udecode/plate-autoformat" = "platejs/react"
    "@udecode/plate-basic-marks" = "platejs/react"
    "@udecode/plate-block-quote" = "platejs/react"
    "@udecode/plate-break" = "platejs/react"
    "@udecode/plate-callout" = "platejs/react"
    "@udecode/plate-caption" = "platejs/react"
    "@udecode/plate-code-block" = "platejs/react"
    "@udecode/plate-combobox" = "platejs/react"
    "@udecode/plate-comments" = "platejs/react"
    "@udecode/plate-common" = "platejs/react"
    "@udecode/plate-date" = "platejs/react"
    "@udecode/plate-dnd" = "platejs/react"
    "@udecode/plate-emoji" = "platejs/react"
    "@udecode/plate-excalidraw" = "platejs/react"
    "@udecode/plate-find-replace" = "platejs/react"
    "@udecode/plate-floating" = "platejs/react"
    "@udecode/plate-font" = "platejs/react"
    "@udecode/plate-heading" = "platejs/react"
    "@udecode/plate-highlight" = "platejs/react"
    "@udecode/plate-horizontal-rule" = "platejs/react"
    "@udecode/plate-indent" = "platejs/react"
    "@udecode/plate-indent-list" = "platejs/react"
    "@udecode/plate-kbd" = "platejs/react"
    "@udecode/plate-layout" = "platejs/react"
    "@udecode/plate-line-height" = "platejs/react"
    "@udecode/plate-link" = "platejs/react"
    "@udecode/plate-list" = "platejs/react"
    "@udecode/plate-markdown" = "platejs/react"
    "@udecode/plate-math" = "platejs/react"
    "@udecode/plate-media" = "platejs/react"
    "@udecode/plate-mention" = "platejs/react"
    "@udecode/plate-node-id" = "platejs/react"
    "@udecode/plate-normalizers" = "platejs/react"
    "@udecode/plate-reset-node" = "platejs/react"
    "@udecode/plate-resizable" = "platejs/react"
    "@udecode/plate-select" = "platejs/react"
    "@udecode/plate-selection" = "platejs/react"
    "@udecode/plate-serializer-csv" = "platejs/react"
    "@udecode/plate-serializer-docx" = "platejs/react"
    "@udecode/plate-serializer-html" = "platejs/react"
    "@udecode/plate-serializer-md" = "platejs/react"
    "@udecode/plate-slash-command" = "platejs/react"
    "@udecode/plate-suggestion" = "platejs/react"
    "@udecode/plate-table" = "platejs/react"
    "@udecode/plate-tag" = "platejs/react"
    "@udecode/plate-toggle" = "platejs/react"
    "@udecode/plate-trailing-block" = "platejs/react"
    "@udecode/plate-utils" = "platejs/react"
    
    # Core plate imports
    "@udecode/plate" = "platejs"
}

# Get all TypeScript and JavaScript files
$files = Get-ChildItem -Path $baseDir -Recurse -Include "*.ts", "*.tsx", "*.js", "*.jsx" | Where-Object { $_.FullName -notlike "*node_modules*" }

Write-Host "Found $($files.Count) files to process" -ForegroundColor Yellow

$processedFiles = 0
$modifiedFiles = 0

foreach ($file in $files) {
    $processedFiles++
    Write-Progress -Activity "Processing files" -Status "Processing $($file.Name)" -PercentComplete (($processedFiles / $files.Count) * 100)
    
    $content = Get-Content -Path $file.FullName -Raw -Encoding UTF8
    $originalContent = $content
    $fileModified = $false
    
    # Apply replacements
    foreach ($oldImport in $replacements.Keys) {
        $newImport = $replacements[$oldImport]
        if ($content -match [regex]::Escape($oldImport)) {
            $content = $content -replace [regex]::Escape($oldImport), $newImport
            $fileModified = $true
        }
    }
    
    # Write back if modified
    if ($fileModified -and $content -ne $originalContent) {
        Set-Content -Path $file.FullName -Value $content -Encoding UTF8 -NoNewline
        $modifiedFiles++
        Write-Host "Updated: $($file.FullName)" -ForegroundColor Green
    }
}

Write-Progress -Activity "Processing files" -Completed

Write-Host "`nMigration completed!" -ForegroundColor Green
Write-Host "Processed: $processedFiles files" -ForegroundColor Yellow
Write-Host "Modified: $modifiedFiles files" -ForegroundColor Green

Write-Host "`nNext steps:" -ForegroundColor Cyan
Write-Host "1. Run 'pnpm build' to test the migration" -ForegroundColor White
Write-Host "2. Check for any remaining compilation errors" -ForegroundColor White
Write-Host "3. Test the application functionality" -ForegroundColor White