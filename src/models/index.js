import UserModel from './user.model.js';
import RiderProfileModel from './riderProfile.model.js';
import DriverProfileModel from './driverProfile.model.js';
import VehicleModel from './vehicle.model.js';
import CountryModel from './country.model.js';
import RideRequestModel from './rideRequest.model.js';
import OfferModel from './offer.model.js';
import TripModel from './trip.model.js';
import OTPModel from './otp.model.js';
import SuspensionModel from './suspension.model.js';
import AppealModel from './appeal.model.js';
import AdminProfileModel from './adminProfile.model.js';
import SettingsModel from './settings.model.js';

const initModels = (sequelize) => {
  const User = UserModel(sequelize);
  const RiderProfile = RiderProfileModel(sequelize);
  const DriverProfile = DriverProfileModel(sequelize);
  const Vehicle = VehicleModel(sequelize);
  const Country = CountryModel(sequelize);
  const RideRequest = RideRequestModel(sequelize);
  const Offer = OfferModel(sequelize);
  const Trip = TripModel(sequelize);
  const OTP = OTPModel(sequelize);
  const Suspension = SuspensionModel(sequelize);
  const Appeal = AppealModel(sequelize);
  const AdminProfile = AdminProfileModel(sequelize);
  const Settings = SettingsModel(sequelize);

  // ===== علاقات =====
  User.hasOne(RiderProfile, { foreignKey: { name: 'userId', allowNull: false }, as: 'riderProfile' });
  RiderProfile.belongsTo(User, { foreignKey: { name: 'userId', allowNull: false }, as: 'user' });

  User.hasOne(DriverProfile, { foreignKey: { name: 'userId', allowNull: false }, as: 'driverProfile' });
  DriverProfile.belongsTo(User, { foreignKey: { name: 'userId', allowNull: false }, as: 'user' });

  DriverProfile.hasMany(Vehicle, { foreignKey: { name: 'driverProfileId', allowNull: false }, as: 'vehicles' });
  Vehicle.belongsTo(DriverProfile, { foreignKey: { name: 'driverProfileId', allowNull: false }, as: 'driverProfile' });

  User.hasMany(RideRequest, { foreignKey: { name: 'riderId', allowNull: false }, as: 'rideRequests' });
  RideRequest.belongsTo(User, { foreignKey: { name: 'riderId', allowNull: false }, as: 'rider' });

  Country.hasMany(RideRequest, { foreignKey: { name: 'countryId', allowNull: false }, as: 'rideRequests' });
  RideRequest.belongsTo(Country, { foreignKey: { name: 'countryId', allowNull: false }, as: 'country' });

  RideRequest.hasMany(Offer, { foreignKey: { name: 'rideRequestId', allowNull: false }, as: 'offers' });
  Offer.belongsTo(RideRequest, { foreignKey: { name: 'rideRequestId', allowNull: false }, as: 'rideRequest' });

  User.hasMany(Offer, { foreignKey: { name: 'driverId', allowNull: false }, as: 'driverOffers' });
  Offer.belongsTo(User, { foreignKey: { name: 'driverId', allowNull: false }, as: 'driver' });

  Offer.hasOne(Trip, { foreignKey: { name: 'offerId', allowNull: false }, as: 'trip' });
  Trip.belongsTo(Offer, { foreignKey: { name: 'offerId', allowNull: false }, as: 'offer' });

  User.hasMany(Suspension, { foreignKey: { name: 'userId', allowNull: false }, as: 'suspensions' });
  Suspension.belongsTo(User, { foreignKey: { name: 'userId', allowNull: false }, as: 'user' });

  User.hasMany(Appeal, { foreignKey: { name: 'userId', allowNull: false }, as: 'appeals' });
  Appeal.belongsTo(User, { foreignKey: { name: 'userId', allowNull: false }, as: 'user' });

  User.hasOne(AdminProfile, { foreignKey: { name: 'userId', allowNull: false }, as: 'adminProfile' });
  AdminProfile.belongsTo(User, { foreignKey: { name: 'userId', allowNull: false }, as: 'user' });

  return {
    User,
    RiderProfile,
    DriverProfile,
    Vehicle,
    Country,
    RideRequest,
    Offer,
    Trip,
    OTP,
    Suspension,
    Appeal,
    AdminProfile,
    Settings,
  };
};

export default initModels;
