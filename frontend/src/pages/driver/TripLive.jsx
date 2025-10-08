import React, { useState } from "react";

export default function TripLiveDriver() {
  const [status, setStatus] = useState("waiting");
  const next = () => {
    if (status === "waiting") setStatus("on_the_way");
    else if (status === "on_the_way") setStatus("ongoing");
    else if (status === "ongoing") setStatus("completed");
  };

  return (
    <div className="max-w-md mx-auto bg-white p-6 mt-10 rounded-2xl shadow-soft text-center">
      <h2 className="text-xl font-semibold text-dark mb-4">🚘 Driver Trip</h2>
      <p className="text-gray-600 mb-6">
        {status === "waiting" ? "Waiting for rider..." :
         status === "on_the_way" ? "Driving to pickup..." :
         status === "ongoing" ? "Trip in progress..." :
         "Trip completed ✅"}
      </p>

      {status !== "completed" && (
        <button onClick={next} className="bg-primary text-dark px-6 py-2 rounded-2xl font-medium shadow-md hover:bg-lime-300">
          Next Step →
        </button>
      )}
    </div>
  );
}
