
import { DataTypes } from 'sequelize';

const TripModel = (sequelize) => {
  const Trip = sequelize.define(
    'Trip',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      status: {
        type: DataTypes.ENUM('created', 'on_the_way', 'ongoing', 'completed', 'cancelled'),
        allowNull: false,
        defaultValue: 'created',
      },
      startAt: {
        type: DataTypes.DATE,
      },
      endAt: {
        type: DataTypes.DATE,
      },
      cashCollected: {
        type: DataTypes.FLOAT,
        allowNull: false,
        defaultValue: 0,
      },
      offerId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
    },
    {
      tableName: 'trips',
      underscored: true,
      timestamps: true,
    }
  );

  return Trip;
};

export default TripModel;