import React, { useState } from "react";

export default function TripLiveRider() {
  const [status] = useState("on_the_way");
  const steps = [
    { key: "on_the_way", label: "Driver on the way" },
    { key: "ongoing", label: "Trip in progress" },
    { key: "completed", label: "Trip completed" }
  ];

  return (
    <div className="max-w-md mx-auto bg-white p-6 mt-10 rounded-2xl shadow-soft text-center">
      <h2 className="text-xl font-semibold mb-4 text-dark">Trip Status</h2>
      <div className="space-y-3">
        {steps.map((s) => (
          <div
            key={s.key}
            className={`p-3 rounded-xl border ${s.key === status ? "bg-primary text-dark font-medium" : "bg-gray-50 text-gray-600"}`}
          >
            {s.label}
          </div>
        ))}
      </div>
    </div>
  );
}
