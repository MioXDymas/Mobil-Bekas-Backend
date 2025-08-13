import express from 'express';
import { connection } from './postgres/postgres.js';

const app = express();
const PORT = 8000;

app.use(express.json()); // Untuk parsing JSON

// Variabel Model
let MobilModel;
let AdminModel;

// Middleware untuk koneksi database
app.use(async (req, res, next) => {
  if (!MobilModel || !AdminModel) {
    try {
      const models = await connection();
      MobilModel = models.MobilModel;
      AdminModel = models.AdminModel;
      next();
    } catch (error) {
      res.status(500).json({ error: 'Koneksi database gagal' });
    }
  } else {
    next();
  }
});

// Middleware autentikasi untuk rute admin
const authenticateAdmin = async (req, res, next) => {
  const { username, password } = req.headers;
  
  if (!username || !password) {
    return res.status(401).json({ error: 'Autentikasi diperlukan' });
  }

  try {
    const admin = await AdminModel.findOne({ where: { username, password } });
    if (!admin) {
      return res.status(403).json({ error: 'Kredensial tidak valid' });
    }
    next();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// RUTE SERVER (Hanya Baca)
app.get('/mobil', async (req, res) => {
  try {
    const semuaMobil = await MobilModel.findAll();
    res.json(semuaMobil);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/mobil/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const mobil = await MobilModel.findByPk(id);
    
    if (!mobil) {
      return res.status(404).json({ error: 'Mobil tidak ditemukan' });
    }
    
    res.json(mobil);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// RUTE ADMIN (CRUD Lengkap)
app.post('/admin/mobil', authenticateAdmin, async (req, res) => {
  try {
    const { nama, type, tahun, harga, gambar } = req.body;
    
    // Validasi input
    if (!nama || !type || !tahun || !harga) {
      return res.status(400).json({ error: "Nama, type, tahun, dan harga harus diisi" });
    }

    const mobilBaru = await MobilModel.create({ 
      nama, 
      type, 
      tahun, 
      harga, 
      gambar: gambar || null 
    });
    res.status(201).json(mobilBaru);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/admin/mobil/:id', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { nama, type, tahun, harga, gambar } = req.body;
    
    // Validasi input
    if (!nama || !type || !tahun || !harga) {
      return res.status(400).json({ error: "Nama, type, tahun, dan harga harus diisi" });
    }

    const [updated] = await MobilModel.update(
      { nama, type, tahun, harga, gambar },
      { where: { id } }
    );
    
    if (updated === 0) {
      return res.status(404).json({ error: 'Mobil tidak ditemukan' });
    }
    
    const mobilDiupdate = await MobilModel.findByPk(id);
    res.json(mobilDiupdate);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/admin/mobil/:id', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await MobilModel.destroy({ where: { id } });
    
    if (deleted === 0) {
      return res.status(404).json({ error: 'Mobil tidak ditemukan' });
    }
    
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Mulai server
connection()
  .then(({ MobilModel, AdminModel }) => {
    // Set model global
    MobilModel = MobilModel;
    AdminModel = AdminModel;
    
    app.listen(PORT, () => {
      console.log(`API Mobil berjalan di http://localhost:${PORT}`);
    });
  })
  .catch(err => {
    console.error('Gagal memulai server:', err);
  });