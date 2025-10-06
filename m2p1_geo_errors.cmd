@echo off
setlocal EnableExtensions EnableDelayedExpansion

rem =========================
rem إعدادات عامة
rem =========================
set "SOCKET_URL=http://localhost:3000"
set "COUNTRY_ID=98fa60cd-a34c-41c3-8292-4316d1bdb723"
set "DRIVER_TOKEN=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6ImRjYjE1N2RjLTdhZTItNGVhNS05NWU0LTA0NjI3ZjdiNzIzMCIsInBob25lIjoiKzk3NDcwMDU1MDEyIiwicm9sZSI6ImRyaXZlciIsImlhdCI6MTc1OTYzNzMzMiwiZXhwIjoxNzYwMjQyMTMyfQ.m7slLzEkt2Qj7gH9OY2uHVa6kpu6cRYBumz8ScPBwNA"
set "RIDER_TOKEN=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjQ4YzMzZTI5LTNkMjAtNDIyZS05MDRlLTIwNTM3ODhhMWM0OSIsInBob25lIjoiKzk3NDcwMDU1NTEyIiwicm9sZSI6InJpZGVyIiwiaWF0IjoxNzU5NjM3ODc2LCJleHAiOjE3NjAyNDI2NzZ9.oT9rOa2bi7V7nz6V_O_CP32wevgidFEhxK04OHF1oUY"

rem تحضير socket.io-client إن لزم
call npm ls socket.io-client >nul 2>nul
if errorlevel 1 (
  echo Installing socket.io-client ...
  call npm i socket.io-client --silent
)

echo.
echo ===========================
echo [A] اختبارات المصادقة السالبة
echo ===========================
echo 1) بدون توكن (توقّع: Authentication token missing)
node -e "const {io}=require('socket.io-client'); const s=io(process.env.SOCKET_URL,{transports:['websocket']}); s.on('connect_error',e=>{console.log('connect_error:',e.message); process.exit(0);});"
echo 2) توكن معطوب (توقّع: jwt malformed / Unauthorized)
node -e "const {io}=require('socket.io-client'); const s=io(process.env.SOCKET_URL,{auth:{token:'bad.token.here'},transports:['websocket']}); s.on('connect_error',e=>{console.log('connect_error:',e.message); process.exit(0);});"

echo.
echo ===========================
echo [B] اختبار الجيوفنس - سائق بعيد
echo ===========================
echo فتح نافذة سائق بعيد (لا يجب استقبال ride:new) ...
start "Driver FAR" cmd /k ^
node -e "const {io}=require('socket.io-client'); const url=process.env.SOCKET_URL; const token=process.env.DRIVER_TOKEN; const s=io(url,{auth:{token},extraHeaders:{Authorization:'Bearer '+token},transports:['websocket']}); s.on('socket:ready',()=>{s.emit('driver:online',{lat:24.000,lng:50.000,country_id:process.env.COUNTRY_ID},ack=>console.log('[FAR online ack]',ack));}); s.on('connect',()=>console.log('[FAR] connected')); s.on('connect_error',e=>console.error('[FAR] connect_error:',e.message)); s.on('ride:new',p=>console.log('[FAR ride:new]',JSON.stringify(p)));"

echo إنشاء رحلة قريبة (يجب أن لا تظهر عند FAR) ...
node -e "const url=process.env.SOCKET_URL; const token=process.env.RIDER_TOKEN; const body={pickup_lat:25.286,pickup_lng:51.532,dropoff_lat:25.301,dropoff_lng:51.515,country_id:process.env.COUNTRY_ID,from_text:'Corniche Doha',to_text:'Souq Waqif',estimated_minutes:18,proposed_price:20,expires_at:'2030-01-01T00:00:00Z'}; (async()=>{const f=typeof fetch!=='undefined'?fetch:(await import('node-fetch')).default; const r=await f(url+'/api/v1/rides',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},body:JSON.stringify(body)}); const j=await r.json(); console.log('RIDE_ID=',j.id);})()"

echo.
echo انتظر 3 ثواني لمراقبة النافذة FAR ...
timeout /t 3 /nobreak >nul

echo.
echo ===========================
echo [C] اختبار الجيوفنس - سائق قريب
echo ===========================
echo فتح نافذة سائق قريب (يجب استقبال ride:new) ...
start "Driver NEAR" cmd /k ^
node -e "const {io}=require('socket.io-client'); const url=process.env.SOCKET_URL; const token=process.env.DRIVER_TOKEN; const s=io(url,{auth:{token},extraHeaders:{Authorization:'Bearer '+token},transports:['websocket']}); s.on('socket:ready',()=>{s.emit('driver:online',{lat:25.285,lng:51.531,country_id:process.env.COUNTRY_ID},ack=>console.log('[NEAR online ack]',ack));}); s.on('connect',()=>console.log('[NEAR] connected')); s.on('connect_error',e=>console.error('[NEAR] connect_error:',e.message)); s.on('ride:new',p=>console.log('[NEAR ride:new]',JSON.stringify(p)));"

echo إنشاء رحلة أخرى (يجب أن تظهر عند NEAR فقط) ...
node -e "const url=process.env.SOCKET_URL; const token=process.env.RIDER_TOKEN; const body={pickup_lat:25.286,pickup_lng:51.532,dropoff_lat:25.301,dropoff_lng:51.515,country_id:process.env.COUNTRY_ID,from_text:'Corniche Doha',to_text:'Souq Waqif',estimated_minutes:18,proposed_price:20,expires_at:'2030-01-01T00:00:00Z'}; (async()=>{const f=typeof fetch!=='undefined'?fetch:(await import('node-fetch')).default; const r=await f(url+'/api/v1/rides',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},body:JSON.stringify(body)}); const j=await r.json(); console.log('RIDE_ID=',j.id);})()"

echo.
echo انتظر 3 ثواني لمراقبة النافذة NEAR ...
timeout /t 3 /nobreak >nul

echo.
echo ===========================
echo [D] أخطاء offer:create
echo ===========================
echo 1) ride_request_id غير موجود (توقّع: Ride request not found)
node -e "const {io}=require('socket.io-client'); const url=process.env.SOCKET_URL; const token=process.env.DRIVER_TOKEN; const s=io(url,{auth:{token},extraHeaders:{Authorization:'Bearer '+token},transports:['websocket']}); s.on('socket:ready',()=>{s.emit('offer:create',{ride_request_id:'not-found',amount:20},ack=>{console.log('offer:create (not-found) ->',ack); setTimeout(()=>process.exit(0),300);});});"
echo 2) بدون amount/price (توقّع: price/amount is required)
node -e "const {io}=require('socket.io-client'); const url=process.env.SOCKET_URL; const token=process.env.DRIVER_TOKEN; const s=io(url,{auth:{token},extraHeaders:{Authorization:'Bearer '+token},transports:['websocket']}); s.on('socket:ready',()=>{s.emit('offer:create',{ride_request_id:'xxxxxxxxxxxx'},ack=>{console.log('offer:create (no amount) ->',ack); setTimeout(()=>process.exit(0),300);});});"

echo.
echo ===========================
echo [E] Socket rate-limit للتحديثات السريعة (توقّع: rate_limited)
echo ===========================
node -e "const {io}=require('socket.io-client'); const url=process.env.SOCKET_URL; const token=process.env.DRIVER_TOKEN; const s=io(url,{auth:{token},extraHeaders:{Authorization:'Bearer '+token},transports:['websocket']}); s.on('socket:ready',()=>{s.emit('driver:online',{lat:25.285,lng:51.531,country_id:process.env.COUNTRY_ID},()=>{let i=0; const iv=setInterval(()=>{i++; s.emit('driver:location:update',{lat:25.285+0.00005*i,lng:51.531+0.00005*i,country_id:process.env.COUNTRY_ID},ack=>console.log('loc ack',ack)); if(i>=5){clearInterval(iv); setTimeout(()=>process.exit(0),500);} },300);});});"

echo.
echo ====== تم تشغيل اختبارات الجيوفنس/الأخطاء. راجع نوافذ Driver FAR و Driver NEAR للمخرجات. ======
echo يمكنك غلق النوافذ بعد المراجعة.
echo.

endlocal
