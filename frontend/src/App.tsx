import { useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import LayoutWrapper from "./components/LayoutWrapper";
import CreateRide from "./pages/rider/CreateRide";
import OffersBoard from "./pages/rider/OffersBoard";
import RiderTripLive from "./pages/rider/TripLive";
import GoOnline from "./pages/driver/GoOnline";
import MakeOffer from "./pages/driver/MakeOffer";
import DriverTripLive from "./pages/driver/TripLive";
import BasicInfo from "./pages/driver/DriverRegistration/BasicInfo";
import IDCard from "./pages/driver/DriverRegistration/IDCard";
import CarRegistration from "./pages/driver/DriverRegistration/CarRegistration";
import ReviewSubmit from "./pages/driver/DriverRegistration/ReviewSubmit";
import { useThemePreference } from "./store/themeStore";

const App = () => {
  const { initializeTheme } = useThemePreference();

  useEffect(() => {
    initializeTheme();
  }, [initializeTheme]);

  return (
    <BrowserRouter>
      <LayoutWrapper>
        <Routes>
          <Route path="/" element={<Navigate to="/rider/create" replace />} />
          <Route path="/rider/create" element={<CreateRide />} />
          <Route path="/rider/offers" element={<OffersBoard />} />
          <Route path="/rider/trip" element={<RiderTripLive />} />
          <Route path="/driver/online" element={<GoOnline />} />
          <Route path="/driver/offer" element={<MakeOffer />} />
          <Route path="/driver/trip" element={<DriverTripLive />} />
          <Route path="/driver/register/basic" element={<BasicInfo />} />
          <Route path="/driver/register/id" element={<IDCard />} />
          <Route path="/driver/register/car" element={<CarRegistration />} />
          <Route path="/driver/register/review" element={<ReviewSubmit />} />
        </Routes>
      </LayoutWrapper>
    </BrowserRouter>
  );
};

export default App;
