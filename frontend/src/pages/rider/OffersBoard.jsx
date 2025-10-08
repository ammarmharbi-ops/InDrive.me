export default function OffersBoard() {
  const offers = [
    { id: 1, driver: "James", car: "Toyota Prius", price: 43, eta: 5, rating: 4.9 },
    { id: 2, driver: "Robert", car: "Honda Civic", price: 39, eta: 3, rating: 5.0 },
    { id: 3, driver: "William", car: "Toyota Camry", price: 39, eta: 3, rating: 4.8 },
    { id: 4, driver: "Mary", car: "Honda Accord", price: 47, eta: 4, rating: 4.9 },
  ];

  return (
    <div className="flex flex-col items-center justify-start min-h-screen p-6 bg-gray-50">
      <h1 className="text-2xl font-bold mb-4">💰 Offers Board</h1>
      {offers.map((offer) => (
        <div key={offer.id} className="card flex justify-between items-center gap-4">
          <div>
            <p className="font-semibold text-gray-800">{offer.car}</p>
            <p className="text-gray-500 text-sm">{offer.driver}</p>
            <p className="text-yellow-500 text-sm">⭐ {offer.rating}</p>
          </div>
          <div className="text-right">
            <p className="text-xl font-bold text-gray-900">${offer.price}</p>
            <p className="text-gray-500 text-sm">{offer.eta} min</p>
          </div>
          <button className="btn-primary px-4 py-2 text-sm">Accept</button>
        </div>
      ))}
    </div>
  );
}
