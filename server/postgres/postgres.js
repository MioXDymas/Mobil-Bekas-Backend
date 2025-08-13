import { Sequelize } from "sequelize";
import { createMobilModel } from "./models/mobilSchema.js";
import { createAdminModel } from "./models/adminSchema.js";

const sequelize = new Sequelize('mobil_db', 'postgres', 'mysecretpassword', {
  host: 'localhost',
  port: 5433,
  dialect: 'postgres',
  logging: false
});

// Inisialisasi model
const MobilModel = createMobilModel(sequelize);
const AdminModel = createAdminModel(sequelize);

const connection = async () => {
  try { 
    await sequelize.authenticate();
    console.log('Koneksi database berhasil');
    
    // Sinkronkan model dengan database
    await MobilModel.sync({ alter: true });
    await AdminModel.sync({ alter: true });
    console.log('Model Mobil dan Admin telah disinkronkan');
    
    // Buat admin default jika belum ada
    await AdminModel.findOrCreate({
      where: { username: 'admin' },
      defaults: {
        username: 'admin',
        password: 'admin123'
      }
    });
    
    return { sequelize, MobilModel, AdminModel };
  } catch (error) {
    console.error('Error koneksi database:', error);
    throw error;
  }
};

export { connection, sequelize, MobilModel, AdminModel };