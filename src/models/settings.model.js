
import { DataTypes } from 'sequelize';

const SettingsModel = (sequelize) => {
  const Settings = sequelize.define(
    'Settings',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      type: {
        type: DataTypes.ENUM('map', 'whatsapp', 'email', 'logo', 'appName'),
        allowNull: false,
      },
      key: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      value: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      is_active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
    },
    {
      tableName: 'settings',
      underscored: true,
      timestamps: true,
    }
  );

  return Settings;
};

export default SettingsModel;