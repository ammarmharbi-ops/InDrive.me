
import { DataTypes } from 'sequelize';

const SuspensionModel = (sequelize) => {
  const Suspension = sequelize.define(
    'Suspension',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      level: {
        type: DataTypes.ENUM('notice', 'warning', '24h', '7d', 'permanent'),
        allowNull: false,
      },
      reason: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      startsAt: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      endsAt: {
        type: DataTypes.DATE,
      },
      active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      userId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
    },
    {
      tableName: 'suspensions',
      underscored: true,
      timestamps: true,
    }
  );

  return Suspension;
};

export default SuspensionModel;