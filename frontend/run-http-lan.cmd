@echo off
set HTTPS=false
set VITE_API_URL=http://172.30.254.66:8080/api
cd /d D:\TripWise\frontend
npm.cmd run dev -- --host 0.0.0.0 --port 5173
