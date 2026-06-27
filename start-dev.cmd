@echo off
set npm_config_cache=%CD%\.npm-cache
npm.cmd run dev -- --host 0.0.0.0 --port 5173
