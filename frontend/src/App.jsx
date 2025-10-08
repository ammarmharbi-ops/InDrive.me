import React, { useState } from "react";
import { BrowserRouter as Router, Routes, Route, NavLink, Navigate } from "react-router-dom";
import "./index.css";

/* Rider pages */
import CreateRide from "./pages/rider/CreateRide";
import OffersBoard from "./pages/rider/OffersBoard";
import TripLiveRider from "./pages/rider/TripLive";

/* Driver pages */
import GoOnline from "./pages/driver/GoOnline";
import Inbox from "./pages/driver/Inbox";
import MakeOffer from "./pages/driver/MakeOffer";
import TripLiveDriver from "./pages/driver/TripLive";

export default function App() {
  const [role, setRole] = useState(localStorage.getItem("role") || "");

  const selectRole = (r) => {
    localStorage.setItem("role", r);
    setRole(r);
  };

  // شاشة اختيار الدور
  if (!role) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-lightGray px-4 text-center">
        <img
          src="https://indriveapp.odoo.com/web/image/website/1/logo/inDrive.me?unique=aae9d25"
          alt="inDrive.me Logo"
          className="w-40 sm:w-48 mb-6 drop-shadow-md rounded-2xl"
        />
        <h1 className="text-3xl sm:text-4xl font-semibold text-dark mb-3">
          Welcome to <span className="text-primary">inDrive.me</span>
        </h1>
        <p className="text-gray-500 text-sm sm:text-base mb-8">Choose your role to start using the demo</p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            onClick={() => selectRole("rider")}
            className="px-8 py-3 bg-primary text-dark rounded-2xl font-medium shadow-md hover:bg-lime-300"
          >
            Continue as Rider
          </button>
          <button
            onClick={() => selectRole("driver")}
            className="px-8 py-3 bg-primary text-dark rounded-2xl font-medium shadow-md hover:bg-lime-300"
          >
            Continue as Driver
          </button>
        </div>

        <footer className="mt-12 text-xs text-gray-400">© 2025 inDrive.me — Demo Interface</footer>
      </div>
    );
  }

  const Tab = ({ to, children }) => (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `px-3 py-1 rounded-xl font-medium transition ${
          isActive ? "bg-primary text-dark" : "text-gray-700 hover:text-primary"
        }`
      }
    >
      {children}
    </NavLink>
  );

  return (
    <Router>
      <nav className="flex flex-wrap justify-between items-center bg-white shadow-md px-4 sm:px-6 py-3 border-b border-gray-100 sticky top-0 z-10">
        <div className="flex items-center gap-2 mb-2 sm:mb-0">
          <img
            src="https://indriveapp.odoo.com/web/image/website/1/logo/inDrive.me?unique=aae9d25"
            alt="logo"
            className="w-12 sm:w-14 rounded-2xl"
          />
          <span className="font-bold text-lg text-dark">inDrive.me</span>
        </div>

        <div className="flex flex-wrap justify-center gap-2 sm:gap-3">
          {role === "rider" ? (
            <>
              <Tab to="/rider/create">Create Ride</Tab>
              <Tab to="/rider/offers">Offers</Tab>
              <Tab to="/rider/trip">Trip</Tab>
            </>
          ) : (
            <>
              <Tab to="/driver/online">Go Online</Tab>
              <Tab to="/driver/inbox">Inbox</Tab>
              <Tab to="/driver/trip">Trip</Tab>
            </>
          )}
        </div>

        <button
          onClick={() => {
            localStorage.removeItem("role");
            setRole("");
          }}
          className="mt-2 sm:mt-0 px-3 py-2 bg-red-100 text-red-600 rounded-md hover:bg-red-200 text-xs font-medium"
        >
          Switch Role
        </button>
      </nav>

      <div className="p-4 sm:p-6 bg-lightGray min-h-screen">
        <Routes>
          {role === "rider" ? (
            <>
              <Route path="/" element={<Navigate to="/rider/create" />} />
              <Route path="/rider/create" element={<CreateRide />} />
              <Route path="/rider/offers" element={<OffersBoard />} />
              <Route path="/rider/trip" element={<TripLiveRider />} />
            </>
          ) : (
            <>
              <Route path="/" element={<Navigate to="/driver/online" />} />
              <Route path="/driver/online" element={<GoOnline />} />
              <Route path="/driver/inbox" element={<Inbox />} />
              <Route path="/driver/make-offer" element={<MakeOffer />} />
              <Route path="/driver/trip" element={<TripLiveDriver />} />
            </>
          )}
        </Routes>
      </div>
    </Router>
  );
}
