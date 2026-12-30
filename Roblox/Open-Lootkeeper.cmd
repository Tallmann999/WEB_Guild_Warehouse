@echo off
setlocal
set "PLACE=%~dp0Guild3D\Workshop84\Lootkeeper-Workshop84.rbxlx"
if not exist "%PLACE%" goto missing
for %%F in ("%PLACE%") do if %%~zF LSS 1024 goto missing
start "" "%PLACE%"
exit /b
:missing
echo The Studio file is missing or is a Git LFS pointer.
echo In the cloned repository run git lfs install and git lfs pull.
pause
exit /b 1
