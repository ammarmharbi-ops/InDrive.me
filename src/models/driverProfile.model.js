import { DataTypes } from 'sequelize';

const DriverProfileModel = (sequelize) => {
  const DriverProfile = sequelize.define(
    'DriverProfile',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      firstName: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      lastName: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      gender: {
        type: DataTypes.ENUM('male', 'female'),
        allowNull: false,
      },
      nationalId: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      city: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      licenseNumber: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      licenseExpiry: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      subscriptionDaysLeft: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      serviceStatus: {
        type: DataTypes.ENUM('online', 'offline'),
        allowNull: false,
      },
      status: {
        type: DataTypes.ENUM('pending', 'active', 'suspended', 'blocked'),
        allowNull: false,
      },
      userId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
    },
    {
      tableName: 'driver_profiles',
      underscored: true,
      timestamps: true,
    }
  );

  return DriverProfile;
};

export default DriverProfileModel;
