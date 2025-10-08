export default function CreateRide() {
  return (
    <div className="flex flex-col items-center justify-start min-h-screen p-6 bg-gray-50">
      <div className="card">
        <h1 className="text-2xl font-bold mb-4 flex items-center justify-center gap-2">
          🚗 <span>Create Ride</span>
        </h1>
        <form className="space-y-3">
          <input type="text" placeholder="Pickup location" />
          <input type="text" placeholder="Dropoff location" />
          <div className="flex gap-3">
            <input type="number" placeholder="Price ($)" className="w-1/2" />
            <input type="number" placeholder="ETA (min)" className="w-1/2" />
          </div>
          <textarea rows="3" placeholder="Additional notes (optional)" />
          <button type="submit" className="btn-primary w-full py-3 mt-3">
            Submit Ride
          </button>
        </form>
      </div>
    </div>
  );
}
