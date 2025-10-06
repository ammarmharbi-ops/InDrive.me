import { DataTypes } from 'sequelize';

const UserModel = (sequelize) => {
  const User = sequelize.define(
    'User',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      phone: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
      },
      name: {
        type: DataTypes.STRING,
        allowNull: true, // ✅ يسمح يكون فاضي عند الإنشاء
      },
      role: {
        type: DataTypes.ENUM('rider', 'driver', 'admin'),
        allowNull: false,
        defaultValue: 'rider', // ✅ إضافة قيمة افتراضية لتجنب Validation error
      },
      language: {
        type: DataTypes.ENUM('ar', 'en', 'tr'),
        allowNull: false,
        defaultValue: 'ar', // ✅ لتجنب الخطأ عند الإنشاء بدون لغة
      },
      status: {
        type: DataTypes.ENUM('active', 'pending', 'suspended', 'blocked'),
        allowNull: false,
        defaultValue: 'active', // ✅ نفس الفكرة
      },
      isActive: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
    },
    {
      tableName: 'users',
      underscored: true,
      timestamps: true,
    }
  );

  return User;
};

export default UserModel;
