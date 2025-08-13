import { DataTypes } from "sequelize";

export const createMobilModel = (sequelize) => {
  const Mobil = sequelize.define('Mobil', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    nama: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: {
        notEmpty: true
      }
    },
    type: {
      type: DataTypes.STRING(50),
      allowNull: false,
      validate: {
        notEmpty: true
      }
    },
    tahun: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        isInt: true,
        min: 1900,
        max: new Date().getFullYear() + 1
      }
    },
    harga: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      validate: {
        isDecimal: true,
        min: 0
      }
    },
    gambar: {
      type: DataTypes.STRING(255),
      allowNull: true
    }
  }, {
    tableName: 'mobil',
    timestamps: false,
    freezeTableName: true
  });

  return Mobil;
};