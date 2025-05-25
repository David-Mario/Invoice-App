import express from 'express';//framework pentru crearea de servere web rapide
import cors from 'cors';//permite accesul la API din frontend (alt port, alt domeniu)
import { Sequelize, DataTypes } from 'sequelize';//sequelize – ORM (Object Relational Mapping) pentru interacțiunea cu MySQL
import mysql from 'mysql2/promise';//permite conexiuni async/await la MySQL
import jwt from 'jsonwebtoken';// pentru autentificare pe bază de token (JWT)
import nodemailer from 'nodemailer';

const app = express();//Creezi aplicația Express
app.use(cors());//Activez cors() și express.json() pentru a putea trimite și primi date JSON
app.use(express.json());

const SECRET_KEY = "facturare_secret_key";//Definesc o cheie secretă pentru criptarea token-urilor JWT.

// 🔧 Conectare la MySQL + creare DB dacă nu există
const connection = await mysql.createConnection({
  host: "127.0.0.1",
  user: "root",
  password: "david",
  port: 3306,
});
await connection.query("CREATE DATABASE IF NOT EXISTS facturaredb");
await connection.end();

// 🔧 Configurare Sequelize
const sequelize = new Sequelize('facturaredb', 'root', 'david', {
  host: 'localhost',
  dialect: 'mysql',
});//Ma conectez cu Sequelize la facturaredb


const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: 'onlineinvoiceapp@gmail.com',
    pass: 'bcuj wzsz cqqv aclc'
  }
});

// ===============================
// MODELE BAZĂ
// ===============================

// 👤 Utilizator
export const Utilizator = sequelize.define("Utilizator", {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  nume: { type: DataTypes.STRING, allowNull: false },
  prenume: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, allowNull: false, unique: true },
  parola: { type: DataTypes.STRING, allowNull: false },
  tara:         { type: DataTypes.STRING, allowNull: true },
  oras:         { type: DataTypes.STRING, allowNull: true },
  strada:       { type: DataTypes.STRING, allowNull: true },
  cod_postal:   { type: DataTypes.STRING, allowNull: true },

  tip: { // firma sau persoana
    type: DataTypes.ENUM("firma", "persoana"),
    allowNull: false
  },

  nume_firma: { // doar pentru firma
    type: DataTypes.STRING,
    allowNull: true
  },

  cui: { // doar pentru firma
    type: DataTypes.STRING,
    allowNull: true,
    unique: true
  },

  cod_verificare: { type: DataTypes.STRING(6), allowNull: true },
  verificat: { type: DataTypes.BOOLEAN, defaultValue: false },
}, {
  timestamps: true,
  freezeTableName: true
});

// 🧾 Factura
export const Factura = sequelize.define("Factura", {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  cod: { type: DataTypes.STRING, allowNull: false, unique: true }, // ex: XM9141
  emitent_id: { type: DataTypes.INTEGER, allowNull: false },
  destinatar_id: { type: DataTypes.INTEGER, allowNull: false },
  status: { type: DataTypes.ENUM('draft', 'pending', 'paid', 'overdue'), defaultValue: 'pending' },
  data_emitere: { type: DataTypes.DATEONLY },
  data_scadenta: { type: DataTypes.DATEONLY },
  suma_totala: { type: DataTypes.FLOAT, allowNull: false },
}, {
  timestamps: true,
  freezeTableName: true
});

// 🧾 Elemente din factură, Fiecare linie dintr-o factură: serviciu / produs.
export const FacturaItem = sequelize.define("FacturaItem", {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  factura_id: { type: DataTypes.INTEGER, allowNull: false },
  descriere: { type: DataTypes.STRING, allowNull: false },
  cantitate: { type: DataTypes.INTEGER, allowNull: false },
  pret_unitar: { type: DataTypes.FLOAT, allowNull: false },
  tva_percent: { type: DataTypes.FLOAT, allowNull: false, defaultValue: 19 }
}, {
  timestamps: false,
  freezeTableName: true
});

// ===============================
// RELAȚII
// ===============================
Utilizator.hasMany(Factura, { foreignKey: 'emitent_id', as: 'FacturiEmise' });
Utilizator.hasMany(Factura, { foreignKey: 'destinatar_id', as: 'FacturiPrimite' });
Factura.belongsTo(Utilizator, { foreignKey: 'emitent_id', as: 'Emitent' });
Factura.belongsTo(Utilizator, { foreignKey: 'destinatar_id', as: 'Destinatar' });
Factura.hasMany(FacturaItem, { foreignKey: 'factura_id' });
FacturaItem.belongsTo(Factura, { foreignKey: 'factura_id' });


// ===============================
// PROTECTIE JWT
// ===============================
const verificaToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(403).json({ message: "Token lipsă." });

  try {
    const decoded = jwt.verify(token, SECRET_KEY);
    req.utilizator = decoded;
    next();
  } catch (err) {
    res.status(401).json({ message: "Token invalid!" });
  }//Extrage tokenul din antetul HTTP, Dacă e valid → atașează datele userului la request (req.utilizator)
};


// ===============================
// AUTENTIFICARE SIMPLĂ http://localhost:3000/login
// ===============================
app.post('/login', async (req, res) => {
  const { email, parola } = req.body;

  try {
    const user = await Utilizator.findOne({ where: { email } });

    if (!email || !parola) {
      return res.status(400).json({ message: "Email și parola sunt obligatorii!" });
    }

    if (!user || user.parola !== parola) {
      return res.status(401).json({ message: 'Date incorecte' });
    }

    if (!user.verificat) {
      return res.status(403).json({ message: 'Contul nu este verificat!' });
    }

    const token = jwt.sign({ id: user.id, email: user.email }, SECRET_KEY, { expiresIn: '2h' });

    res.json({
      token,
      id: user.id,
      nume: user.nume,
      prenume: user.prenume,
      tip: user.tip,
      nume_firma: user.nume_firma,
      cui: user.cui
    });
  } catch (err) {
    console.error("Eroare la login:", err);
    res.status(500).json({ message: "Eroare la server!" });
  }
});


// Signup – cont nou + trimite cod, http://localhost:3000/signup
app.post('/signup', async (req, res) => {
  const { nume, prenume, email, parola, tip, nume_firma, cui } = req.body;

  try {
    // Verificăm tipul de persoană
    if (!["firma", "persoana"].includes(tip)) {
      return res.status(400).json({ message: "Tipul trebuie să fie 'firma' sau 'persoana'." });
    }

    // Validare câmpuri pentru firmă
    if (tip === "firma") {
      if (!nume_firma || !cui) {
        return res.status(400).json({ message: "Pentru firmă, nume_firma și CUI sunt obligatorii!" });
      }
    }

    const dejaExista = await Utilizator.findOne({ where: { email } });
    if (dejaExista) {
      return res.status(400).json({ message: "Email deja folosit!" });
    }

    const cod = Math.floor(100000 + Math.random() * 900000).toString();

    await Utilizator.create({
      nume,
      prenume,
      email,
      parola,
      tip,
      nume_firma: tip === "firma" ? nume_firma : null,
      cui: tip === "firma" ? cui : null,
      cod_verificare: cod,
      verificat: false
    });

    await transporter.sendMail({
      from: 'onlineinvoiceapp@gmail.com',
      to: email,
      subject: "Cod verificare cont",
      text: `Codul tău de verificare este: ${cod}`
    });

    res.status(201).json({ message: "Cont creat! Verifică email-ul pentru codul de activare." });
  } catch (err) {
    console.error("Eroare la înregistrare:", err);
    res.status(500).json({ message: "Eroare la server!" });
  }
});


// ✅ Verifică codul primit pe email, http://localhost:3000/verifica-cod
app.post('/verifica-cod', async (req, res) => {
  const { email, cod } = req.body;

  try {
    const user = await Utilizator.findOne({ where: { email, cod_verificare: cod } });

    if (!user) return res.status(400).json({ message: "Cod incorect!" });

    user.verificat = true;
    user.cod_verificare = null;
    await user.save();

    res.json({ message: "Cont verificat cu succes!" });
  } catch (err) {
    console.error("Eroare verificare cod:", err);
    res.status(500).json({ message: "Eroare la server!" });
  }
});

//vizualizare toti utilizatorii http://localhost:3000/utilizatori
app.get('/utilizatori', async (req, res) => {
  try {
    const utilizatori = await Utilizator.findAll(); // fără filtrare de coloane
    res.json(utilizatori);
  } catch (err) {
    console.error("Eroare la listare utilizatori:", err);
    res.status(500).json({ message: "Eroare la server!" });
  }
});


//sterge un utilizator dupa id
app.delete('/sterge-utilizator/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const utilizator = await Utilizator.findByPk(id);

    if (!utilizator) {
      return res.status(404).json({ message: "Utilizatorul nu există." });
    }

    await utilizator.destroy();
    res.json({ message: `Utilizatorul cu ID ${id} a fost șters.` });
  } catch (err) {
    console.error("Eroare la ștergere utilizator:", err);
    res.status(500).json({ message: "Eroare la server!" });
  }
});

app.post('/adauga-factura', verificaToken, async (req, res) => {
  const {
    destinatarEmail,
    data_scadenta,
    descriere,
    cantitate,
    pret_unitar
  } = req.body;

  try {
    const destinatar = await Utilizator.findOne({ where: { email: destinatarEmail } });

    if (!destinatar) {
      return res.status(404).json({ message: "Destinatarul nu există." });
    }

    const cod = "XM" + Math.floor(1000 + Math.random() * 9000);
    const suma_totala = cantitate * pret_unitar;
    const factura = await Factura.create({
      cod,
      emitent_id: req.utilizator.id,
      destinatar_id: destinatar.id,
      data_emitere: new Date(),
      data_scadenta,
      suma_totala,
      status: 'pending',
    });

    await FacturaItem.create({
      factura_id: factura.id,
      descriere,
      cantitate,
      pret_unitar
    });

    res.status(201).json({ message: "Factură creată cu succes!", factura });
  } catch (err) {
    console.error("Eroare creare factură:", err);
    res.status(500).json({ message: "Eroare la server!" });
  }
});

app.get('/facturile-mele', verificaToken, async (req, res) => {
  try {
    const facturi = await Factura.findAll({
      where: { emitent_id: req.utilizator.id },
      include: [
        { model: Utilizator, as: 'Destinatar', attributes: ['nume', 'prenume', 'nume_firma'] }
      ],
      order: [['data_emitere', 'DESC']]
    });

    res.json(facturi);
  } catch (err) {
    console.error("Eroare la preluarea facturilor:", err);
    res.status(500).json({ message: "Eroare la server!" });
  }
});


app.get('/facturile-primite', verificaToken, async (req, res) => {
  try {
    const facturi = await Factura.findAll({
      where: { destinatar_id: req.utilizator.id },
      include: [
        { model: Utilizator, as: 'Emitent', attributes: ['nume', 'prenume', 'nume_firma'] }
      ],
      order: [['data_emitere', 'DESC']]
    });

    res.json(facturi);
  } catch (err) {
    console.error("Eroare la facturile primite:", err);
    res.status(500).json({ message: "Eroare la server!" });
  }
});



// ===============================
// PORNIRE SERVER
// ===============================
sequelize.sync()
  .then(() => {
    console.log("✅ Baza de date sincronizată!");
    app.listen(3000, () => {
      console.log("🌐 Serverul rulează pe http://localhost:3000");
    });
  })
  .catch((err) => {
    console.error("❌ Eroare la sincronizare:", err);
  });//creează toate tabelele definite în modele Apoi pornește serverul pe portul 3000