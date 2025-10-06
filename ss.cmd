@echo off
set "NODE_EXTRA_CA_CERTS=%~dp0certs\corp-root.pem"
node .\src\server.js