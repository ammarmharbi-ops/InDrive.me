import React, { useState } from "react";

export default function GoOnline() {
  const [online, setOnline] = useState(false);

  return (
    <div className="flex flex-col items-center justify-center mt-20 text-center">
      <h2 className="text-2xl font-semibold text-dark mb-4">🧭 Go Online</h2>
      <p className="text-gray-600 mb-6">{online ? "You are now online 🚀" : "Switch online to start receiving rides."}</p>
      <button
        onClick={() => setOnline(!online)}
        className={`px-8 py-3 font-semibold rounded-2xl transition-all shadow-md ${
          online ? "bg-red-100 text-red-600 hover:bg-red-200" : "bg-primary text-dark hover:bg-lime-300"
        }`}
      >
        {online ? "Go Offline" : "Go Online"}
      </button>
    </div>
  );
}
