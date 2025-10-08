import React, { useState } from "react";

export default function MakeOffer() {
  const [price, setPrice] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    alert(`Offer sent! Price: $${price}\nMessage: ${message}`);
  };

  return (
    <div className="max-w-md mx-auto bg-white p-6 mt-10 rounded-2xl shadow-soft">
      <h2 className="text-2xl font-semibold text-center text-dark mb-5">💵 Make Offer</h2>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <input
          type="number"
          placeholder="Offer price ($)"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          className="p-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary outline-none"
        />
        <textarea
          placeholder="Message to rider (optional)"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="p-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary outline-none"
        />
        <button type="submit" className="mt-3 bg-primary text-dark font-semibold py-3 rounded-2xl shadow-md hover:bg-lime-300">
          Submit Offer
        </button>
      </form>
    </div>
  );
}
