
import { DataTypes } from 'sequelize';

const VehicleModel = (sequelize) => {
  const currentYear = new Date().getFullYear();
  const Vehicle = sequelize.define(
    'Vehicle',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      make: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      model: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      year: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          min: currentYear - 19,
          max: currentYear,
        },
      },
      color: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      bodyType: {
        type: DataTypes.ENUM('saloon', 'station', 'suv', 'van', 'wagon', 'pickup', 'other'),
        allowNull: false,
      },
      driverProfileId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
    },
    {
      tableName: 'vehicles',
      underscored: true,
      timestamps: true,
    }
  );

  return Vehicle;
};

export default VehicleModel;