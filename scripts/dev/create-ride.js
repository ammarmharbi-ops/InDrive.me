// scripts/dev/create-ride.js
import 'dotenv/config';
import axios from "axios";
import dotenv from "dotenv";
dotenv.config();

const BASE_URL = process.env.SOCKET_URL || "http://localhost:3000";
const TOKEN = process.env.RIDER_JWT;
const COUNTRY_ID = process.env.COUNTRY_ID;
const FROM_LAT = process.env.RIDE_FROM_LAT || 25.285;
const FROM_LNG = process.env.RIDE_FROM_LNG || 51.531;
const TO_LAT = process.env.RIDE_TO_LAT || 25.300;
const TO_LNG = process.env.RIDE_TO_LNG || 51.520;

async function createRide() {
  try {
    console.log("🚗 Creating ride via REST...");
    const res = await axios.post(
      `${BASE_URL}/api/rides`,
      {
        country_id: COUNTRY_ID,
        from_lat: FROM_LAT,
        from_lng: FROM_LNG,
        to_lat: TO_LAT,
        to_lng: TO_LNG,
      },
      { headers: { Authorization: `Bearer ${TOKEN}` } }
    );
    console.log("✅ Ride created:", res.data);
  } catch (err) {
    console.error("❌ Error:", err.response?.data || err.message);
  }
}

createRide();
