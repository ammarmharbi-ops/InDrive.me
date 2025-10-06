@echo off
setlocal EnableExtensions EnableDelayedExpansion

rem =========================
rem الإعدادات
rem =========================
set "SOCKET_URL=http://localhost:3000"
set "COUNTRY_ID=98fa60cd-a34c-41c3-8292-4316d1bdb723"

rem توكنات الاختبار (سائق/راكب)
set "DRIVER_TOKEN=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6ImRjYjE1N2RjLTdhZTItNGVhNS05NWU0LTA0NjI3ZjdiNzIzMCIsInBob25lIjoiKzk3NDcwMDU1MDEyIiwicm9sZSI6ImRyaXZlciIsImlhdCI6MTc1OTYzNzMzMiwiZXhwIjoxNzYwMjQyMTMyfQ.m7slLzEkt2Qj7gH9OY2uHVa6kpu6cRYBumz8ScPBwNA"
set "RIDER_TOKEN=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjQ4YzMzZTI5LTNkMjAtNDIyZS05MDRlLTIwNTM3ODhhMWM0OSIsInBob25lIjoiKzk3NDcwMDU1NTEyIiwicm9sZSI6InJpZGVyIiwiaWF0IjoxNzU5NjM3ODc2LCJleHAiOjE3NjAyNDI2NzZ9.oT9rOa2bi7V7nz6V_O_CP32wevgidFEhxK04OHF1oUY"

rem =========================
rem تحضير مكتبة عميل Socket.io إن لزم
rem =========================
call npm ls socket.io-client >nul 2>nul
if errorlevel 1 (
  echo Installing socket.io-client ...
  call npm i socket.io-client --silent
)

rem =========================
rem نافذة مراقبة السائق (تبقى مفتوحة)
rem =========================
start "Driver Socket" cmd /k ^
node -e "const {io}=require('socket.io-client'); const url=process.env.SOCKET_URL||'http://localhost:3000'; const token=process.env.DRIVER_TOKEN; const country=process.env.COUNTRY_ID; const lat=25.285, lng=51.531; const s=io(url,{auth:{token},extraHeaders:{Authorization:'Bearer '+token},transports:['websocket']}); s.on('connect',()=>console.log('[driver] connected', s.id)); s.on('connect_error',e=>console.error('[driver] connect_error:',e.message)); s.on('socket:ready',m=>{console.log('[driver] socket:ready',m); s.emit('driver:online',{lat,lng,country_id:country},ack=>console.log('[driver] online ack',ack));}); ['ride:new','offer:accepted','offer:closed','trip:status:broadcast','driver:presence','driver:offline','driver:location'].forEach(evt=>s.on(evt,p=>console.log('[driver event]',evt, JSON.stringify(p))))"

rem =========================
rem نافذة مراقبة الراكب (تبقى مفتوحة)
rem =========================
start "Rider Socket" cmd /k ^
node -e "const {io}=require('socket.io-client'); const url=process.env.SOCKET_URL||'http://localhost:3000'; const token=process.env.RIDER_TOKEN; const s=io(url,{auth:{token},extraHeaders:{Authorization:'Bearer '+token},transports:['websocket']}); s.on('connect',()=>console.log('[rider] connected', s.id)); s.on('connect_error',e=>console.error('[rider] connect_error:',e.message)); s.on('socket:ready',m=>console.log('[rider] socket:ready',m)); ['offer:new','offer:accepted','offer:closed','trip:status:broadcast'].forEach(evt=>s.on(evt,p=>console.log('[rider event]',evt, JSON.stringify(p))))"

echo Waiting 2s for watcher sockets to attach...
timeout /t 2 /nobreak >nul

rem =========================
rem سلسلة آلية: إنشاء رحلة -> عرض -> قبول -> حالات الرحلة
rem =========================
echo Running automated flow (ride -> offer -> accept -> trip statuses) ...
node -e "const url=process.env.SOCKET_URL||'http://localhost:3000'; const COUNTRY=process.env.COUNTRY_ID; const RIDER_TOKEN=process.env.RIDER_TOKEN; const DRIVER_TOKEN=process.env.DRIVER_TOKEN; (async()=>{ const fetchFn=typeof fetch!=='undefined'?fetch:(await import('node-fetch')).default; const rideBody={pickup_lat:25.286,pickup_lng:51.532,dropoff_lat:25.301,dropoff_lng:51.515,country_id:COUNTRY,from_text:'Corniche Doha',to_text:'Souq Waqif',notes:'M2 scripted ride test',expires_at:'2030-01-01T00:00:00Z',estimated_minutes:18,proposed_price:20}; const r=await fetchFn(url+'/api/v1/rides',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+RIDER_TOKEN},body:JSON.stringify(rideBody)}); const ride=await r.json(); console.log('RIDE_ID=',ride.id); const {io}=require('socket.io-client'); const s=io(url,{auth:{token:DRIVER_TOKEN},extraHeaders:{Authorization:'Bearer '+DRIVER_TOKEN},transports:['websocket']}); await new Promise(res=>s.on('socket:ready',()=>{s.emit('driver:online',{lat:25.285,lng:51.531,country_id:COUNTRY},()=>res());})); const offerId=await new Promise((resolve,reject)=>{ s.emit('offer:create',{ride_request_id:String(ride.id),amount:20,notes:'I can arrive in 6 min'},ack=>{ console.log('offer:create ack',ack); if(ack&&ack.success&&ack.offer&&ack.offer.id) resolve(ack.offer.id); else reject(new Error('offer create failed')); }); }); console.log('OFFER_ID=',offerId); const acc=await (await fetchFn(url+'/api/v1/offers/'+offerId+'/accept',{method:'POST',headers:{'Authorization':'Bearer '+RIDER_TOKEN}})).json(); console.log('ACCEPT=',acc); const tripId=String(acc.tripId||acc.trip_id||acc.trip||''); const upd=(st)=>new Promise(res=>s.emit('trip:status:update',{trip_id:tripId,status:st,completed_at:st==='completed'?new Date().toISOString():undefined},a=>{console.log(st,'ack',a); res();})); await new Promise(r=>setTimeout(r,600)); await upd('on_the_way'); await new Promise(r=>setTimeout(r,600)); await upd('ongoing'); await new Promise(r=>setTimeout(r,600)); await upd('completed'); setTimeout(()=>process.exit(0),800); })().catch(e=>{console.error(e); process.exit(1);});"

echo.
echo ========== DONE ==========
echo افتح نافذتي "Driver Socket" و "Rider Socket" لمشاهدة الأحداث الحية.
echo يمكنك إعادة تشغيل هذا الملف لإعادة سيناريو كامل جديد.
echo.

endlocal
