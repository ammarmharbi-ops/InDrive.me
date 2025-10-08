# inDrive.me — Frontend (React + Vite + TypeScript)

This folder contains the **frontend web app** for the [inDrive.me](https://github.com/ammarmharbi-ops/inDrive.ME) project.  
It is a modern React application built with **Vite**, styled with **TailwindCSS**, and powered by **socket.io** for real-time ride offers.

---

## 🧭 Overview

✅ Current phase: **M2-P3 (Frontend Implementation)**  
🏗️ Roadmap: M1 ✅ → M2 ✅ → M2-P3 🟢 → M3 → M4 → M5  

The frontend simulates the real **inDrive offer/bid experience** between riders and drivers.

- Riders create ride requests and propose a price.  
- Drivers within a geofence receive the request and send live offers.  
- Riders view offers in realtime, accept one, and start the trip.  
- Trip lifecycle updates (on_the_way → ongoing → completed) are broadcast to both sides via socket.io.

---

## ⚙️ Tech Stack
- React (Vite + TypeScript)
- TailwindCSS (`#C1F21D` as brand color)
- Zustand (state management)
- i18n (English + Arabic) with full RTL support
- socket.io-client (realtime)
- REST API integration with `api.ts`
- JWT stored locally during development only

---

## 📁 Project Structure
