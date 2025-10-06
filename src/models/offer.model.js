
import { DataTypes } from 'sequelize';

const OfferModel = (sequelize) => {
  const Offer = sequelize.define(
    'Offer',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      price: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      message: {
        type: DataTypes.STRING,
      },
      status: {
        type: DataTypes.ENUM('pending', 'accepted', 'rejected', 'expired'),
        allowNull: false,
      },
      rideRequestId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      driverId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
    },
    {
      tableName: 'offers',
      underscored: true,
      timestamps: true,
    }
  );

  return Offer;
};

export default OfferModel;