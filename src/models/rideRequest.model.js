
import { DataTypes } from 'sequelize';

const RideRequestModel = (sequelize) => {
  const RideRequest = sequelize.define(
    'RideRequest',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      fromText: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      toText: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      fromLat: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      fromLng: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      toLat: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      toLng: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      estimatedMinutes: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      proposedPrice: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      status: {
        type: DataTypes.ENUM('open', 'selected', 'cancelled', 'expired'),
        allowNull: false,
        defaultValue: 'open',
      },
      expiresAt: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      riderId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      countryId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
    },
    {
      tableName: 'ride_requests',
      underscored: true,
      timestamps: true,
    }
  );

  return RideRequest;
};

export default RideRequestModel;