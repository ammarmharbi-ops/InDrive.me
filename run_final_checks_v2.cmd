@echo off
setlocal EnableExtensions EnableDelayedExpansion
title M2-P2 Final Checks v2 (robust)

:: ===== (0) Env =====
set "DRIVER_JWT=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6ImRjYjE1N2RjLTdhZTItNGVhNS05NWU0LTA0NjI3ZjdiNzIzMCIsInBob25lIjoiKzk3NDcwMDU1MDEyIiwicm9sZSI6ImRyaXZlciIsImlhdCI6MTc1OTYzNzMzMiwiZXhwIjoxNzYwMjQyMTMyfQ.m7slLzEkt2Qj7gH9OY2uHVa6kpu6cRYBumz8ScPBwNA"
set "RIDER_JWT=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjQ4YzMzZTI5LTNkMjAtNDIyZS05MDRlLTIwNTM3ODhhMWM0OSIsInBob25lIjoiKzk3NDcwMDU1NTEyIiwicm9sZSI6InJpZGVyIiwiaWF0IjoxNzU5NjM3ODc2LCJleHAiOjE3NjAyNDI2NzZ9.oT9rOa2bi7V7nz6V_O_CP32wevgidFEhxK04OHF1oUY"
set "BASE=http://localhost:3000"
set "API=%BASE%/api/v1"
set "COUNTRY_ID=98fa60cd-a34c-41c3-8292-4316d1bdb723"

where node >nul 2>nul || (echo [ERR] Node not in PATH & goto :end)
curl --version >nul 2>nul || (echo [ERR] curl not in PATH & goto :end)
if not exist node_modules\socket.io-client (
  echo Installing socket.io-client...
  call npm i --silent socket.io-client || echo [WARN] install failed, will try anyway
)

echo.
echo ===== (1) Rider creates a new ride =====
del ride_id.txt 2>nul
node -e "const fs=require('fs');const t=process.env.RIDER_JWT;const u=(process.env.API||'http://localhost:3000/api/v1')+'/rides';const b={pickup_lat:25.286,pickup_lng:51.532,dropoff_lat:25.301,dropoff_lng:51.515,country_id:process.env.COUNTRY_ID,from_text:'Corniche Doha',to_text:'Souq Waqif',notes:'M2 scripted ride test',expires_at:'2030-01-01T00:00:00Z',estimated_minutes:18,proposed_price:20};fetch(u,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+t},body:JSON.stringify(b)}).then(r=>r.json()).then(j=>{console.log('create ride =>',j);const id=j?.id||j?.data?.id;id&&fs.writeFileSync('ride_id.txt',id)}).catch(e=>console.error(e));"

:: انتظر حتى يُكتب الملف (أقصى 3 ثواني)
set _tries=0
:wait_ride
if exist ride_id.txt goto got_ride
set /a _tries+=1
if %_tries% gtr 6 (echo [ERR] ride_id.txt not found & goto :end)
ping -n 1 127.0.0.1 >nul
goto wait_ride
:got_ride
set /p RIDE_ID=<ride_id.txt
del ride_id.txt >nul 2>nul
echo RIDE_ID=%RIDE_ID%
echo.

echo ===== (2) Driver creates an offer (pending) =====
del offer_id.txt 2>nul
node -e "const fs=require('fs');const t=process.env.DRIVER_JWT;const u=(process.env.API||'http://localhost:3000/api/v1')+'/offers';const b={ride_request_id:process.env.RIDE_ID,amount:22,message:'I can arrive in 6 min'};fetch(u,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+t},body:JSON.stringify(b)}).then(r=>r.json()).then(j=>{console.log('create offer =>',j);const id=j?.id||j?.data?.id||j?.offer?.id;id&&fs.writeFileSync('offer_id.txt',id)}).catch(e=>console.error(e));"

set _tries=0
:wait_offer
if exist offer_id.txt goto got_offer
set /a _tries+=1
if %_tries% gtr 6 (echo [ERR] offer_id.txt not found & goto :end)
ping -n 1 127.0.0.1 >nul
goto wait_offer
:got_offer
set /p OFFER_ID=<offer_id.txt
del offer_id.txt >nul 2>nul
echo OFFER_ID=%OFFER_ID%
echo.

echo ===== (3) Duplicate-offer protection (expect 409/err) =====
curl -s -X POST "%API%/offers" -H "Authorization: Bearer %DRIVER_JWT%" -H "Content-Type: application/json" -d "{\"ride_request_id\":\"%RIDE_ID%\",\"amount\":22,\"message\":\"dup test\"}"
echo.
echo.

echo ===== (4) Role security (expect 403) =====
echo -- rider tries to create offer
curl -s -X POST "%API%/offers" -H "Authorization: Bearer %RIDER_JWT%" -H "Content-Type: application/json" -d "{\"ride_request_id\":\"%RIDE_ID%\",\"amount\":20,\"message\":\"wrong role\"}"
echo.
echo -- driver tries to accept offer
curl -s -X POST "%API%/offers/%OFFER_ID%/accept" -H "Authorization: Bearer %DRIVER_JWT%"
echo.
echo.

echo ===== (5) Backfill ACL =====
echo -- driver reads rider pending (expect 403)
curl -s "%API%/rides/%RIDE_ID%/offers?status=pending" -H "Authorization: Bearer %DRIVER_JWT%"
echo.
echo -- rider reads pending
curl -s "%API%/rides/%RIDE_ID%/offers?status=pending" -H "Authorization: Bearer %RIDER_JWT%"
echo.
echo.

echo ===== (6) Rider accepts the offer =====
del trip_id.txt 2>nul
node -e "const fs=require('fs');const t=process.env.RIDER_JWT;const u=(process.env.API||'http://localhost:3000/api/v1')+'/offers/'+process.env.OFFER_ID+'/accept';fetch(u,{method:'POST',headers:{'Authorization':'Bearer '+t}}).then(r=>r.json()).then(j=>{console.log('accept =>',j);const id=j?.data?.trip_id||j?.trip_id;id&&fs.writeFileSync('trip_id.txt',id)}).catch(e=>console.error(e));"

set _tries=0
:wait_trip
if exist trip_id.txt goto got_trip
set /a _tries+=1
if %_tries% gtr 6 (echo [ERR] trip_id.txt not found & goto :end)
ping -n 1 127.0.0.1 >nul
goto wait_trip
:got_trip
set /p TRIP_ID=<trip_id.txt
del trip_id.txt >nul 2>nul
echo TRIP_ID=%TRIP_ID%
echo.

echo ===== (7) Acceptance race (one should fail) =====
node -e "const u=(process.env.API||'http://localhost:3000/api/v1')+'/offers/'+process.env.OFFER_ID+'/accept';const h={'Authorization':'Bearer '+process.env.RIDER_JWT};Promise.allSettled([fetch(u,{method:'POST',headers:h}),fetch(u,{method:'POST',headers:h})]).then(async rs=>{for(const r of rs){if(r.status==='fulfilled'){console.log('HTTP',r.value.status, await r.value.text());}else{console.log('rejected',r.reason)}}});"
echo.

echo ===== (8) Backfill after accept =====
curl -s "%API%/rides/%RIDE_ID%/offers?status=accepted" -H "Authorization: Bearer %RIDER_JWT%"
echo.
curl -s "%API%/rides/%RIDE_ID%/offers?status=pending"  -H "Authorization: Bearer %RIDER_JWT%"
echo.
echo.

echo ===== (9) FSM broadcast quick check =====
start "RIDER-LISTENER" cmd /c ^
 node -e "const {io}=require('socket.io-client');const s=io(process.env.BASE,{transports:['websocket'],auth:{token:process.env.RIDER_JWT}});s.on('connect',()=>{console.log('rider connected',s.id);s.emit('rider:ride:subscribe',{ride_id:process.env.RIDE_ID},ack=>console.log('subscribe ack',ack));});s.on('trip:status:broadcast',m=>console.log('trip:status:broadcast',m));setTimeout(()=>{},1<<30);"

node -e "const {io}=require('socket.io-client');const id=process.env.TRIP_ID;const s=io(process.env.BASE,{transports:['websocket'],auth:{token:process.env.DRIVER_JWT}});const send=(st,l)=>s.emit('trip:status:update',{trip_id:id,status:st},ack=>console.log(l,ack));s.on('connect',()=>{send('on_the_way','step1');setTimeout(()=>send('ongoing','step2'),600);setTimeout(()=>send('completed','step3'),1200);setTimeout(()=>s.close(),1700);});"
echo.
echo ===== DONE. =====

:end
echo.
endlocal
