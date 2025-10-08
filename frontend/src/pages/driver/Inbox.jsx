import React, { useState } from "react";

const mockRides = [
  { id: 1, from: "Doha Corniche", to: "Souq Waqif", price: 20, eta: 15 },
  { id: 2, from: "Villaggio Mall", to: "Lusail Marina", price: 35, eta: 25 }
];

export default function Inbox() {
  const [rides] = useState(mockRides);
  const makeOffer = (id) => alert(`Make offer for ride #${id}`);

  return (
    <div className="max-w-md mx-auto mt-10 space-y-4">
      <h2 className="text-2xl font-semibold text-center text-dark mb-6">Ride Requests</h2>

      {rides.map((ride) => (
        <div
          key={ride.id}
          className="bg-white rounded-2xl shadow-soft p-4 flex justify-between items-center border border-gray-100 hover:shadow-lg transition"
        >
          <div>
            <p className="text-dark font-medium">{ride.from} → {ride.to}</p>
            <p className="text-gray-500 text-sm">{ride.eta} min away</p>
          </div>
          <div className="text-right">
            <h4 className="text-lg font-bold text-dark">${ride.price}</h4>
            <button onClick={() => makeOffer(ride.id)} className="bg-primary text-dark px-4 py-1 rounded-xl font-medium text-sm hover:bg-lime-300 mt-2">
              Make Offer
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
