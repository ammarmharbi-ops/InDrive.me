
import { DataTypes } from 'sequelize';

const RiderProfileModel = (sequelize) => {
  const RiderProfile = sequelize.define(
    'RiderProfile',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      history: {
        type: DataTypes.JSON,
      },
      userId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
    },
    {
      tableName: 'rider_profiles',
      underscored: true,
      timestamps: true,
    }
  );

  return RiderProfile;
};

export default RiderProfileModel;