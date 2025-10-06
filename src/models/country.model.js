import { DataTypes } from 'sequelize';

const CountryModel = (sequelize) => {
  const Country = sequelize.define(
    'Country',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      iso2: {
        type: DataTypes.STRING(2),
        allowNull: false,
      },
      dialCode: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      emergencyNumber: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      defaultGeoFenceKm: {
        type: DataTypes.FLOAT,
        allowNull: false,
        defaultValue: 10,
      },
      offerWindowMinutes: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 10,
      },
    },
    {
      tableName: 'countries',
      underscored: true,
      timestamps: true,
    }
  );

  return Country;
};

export default CountryModel;