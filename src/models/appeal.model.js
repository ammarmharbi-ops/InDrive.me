import { DataTypes } from 'sequelize';

const AppealModel = (sequelize) => {
  const Appeal = sequelize.define(
    'Appeal',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      message: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      status: {
        type: DataTypes.ENUM('pending', 'accepted', 'rejected'),
        allowNull: false,
        defaultValue: 'pending',
      },
      reviewedAt: {
        type: DataTypes.DATE,
      },
      userId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
    },
    {
      tableName: 'appeals',
      underscored: true,
      timestamps: true,
    }
  );

  return Appeal;
};

export default AppealModel;

