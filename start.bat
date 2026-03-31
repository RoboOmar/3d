@echo off
echo Starting local server at http://localhost:8000...
echo You can stop the server by closing this window or pressing Ctrl+C.
start http://localhost:8000
python -m http.server 8000
