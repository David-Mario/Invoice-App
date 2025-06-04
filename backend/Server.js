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
  password: "ana",
  port: 3306,
});
await connection.query("CREATE DATABASE IF NOT EXISTS facturaredb");
await connection.end();

// 🔧 Configurare Sequelize
const sequelize = new Sequelize('facturaredb', 'root', 'ana', {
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

  localitate:   { type: DataTypes.STRING, allowNull: true },
  adresa_completa: { type: DataTypes.STRING, allowNull: true },
  judet:        { type: DataTypes.STRING, allowNull: true },
  telefon:      { type: DataTypes.STRING, allowNull: true },
  numar_onrc:   { type: DataTypes.STRING, allowNull: true },

  tip: {
    type: DataTypes.ENUM("firma", "pfa"),
    allowNull: false
  },

  nume_firma: {
    type: DataTypes.STRING,
    allowNull: true
  },

  cui: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: {
      is: /^\d{6,9}$/i
    }
  },

  cod_verificare: { type: DataTypes.STRING(6), allowNull: true },
  verificat: { type: DataTypes.BOOLEAN, defaultValue: false }
}, {
  timestamps: true,
  freezeTableName: true
});

// 🧾 Factura
export const Factura = sequelize.define("Factura", {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },

  // Identificatori unici
  serie_factura: { type: DataTypes.STRING(2), allowNull: false },  // ex: "FA"
  numar_factura: { type: DataTypes.INTEGER, allowNull: false },    // autoincrement per emitent

  emitent_cui: { type: DataTypes.STRING, allowNull: false },
  destinatar_cui: { type: DataTypes.STRING, allowNull: false },

  status: {
    type: DataTypes.ENUM('draft', 'pending', 'paid'),
    defaultValue: 'pending'
  },

  data_emitere: { type: DataTypes.DATEONLY },
  suma_totala: { type: DataTypes.FLOAT, allowNull: false },

  platitor_tva: { type: DataTypes.BOOLEAN, defaultValue: false },
  cota_tva: {
    type: DataTypes.ENUM('nu_e_cazul', '19'),
    defaultValue: 'nu_e_cazul'
  },

  banca_emitent: { type: DataTypes.STRING, allowNull: true },

  modalitate_plata: {
    type: DataTypes.ENUM('virament', 'numerar'),
    allowNull: true
  },

  numar_chitanta: {
    type: DataTypes.INTEGER,
    allowNull: true
  }
}, {
  timestamps: true,
  freezeTableName: true
});

// 🧾 Elemente din factură, Fiecare linie dintr-o factură: serviciu / produs.
export const FacturaItem = sequelize.define("FacturaItem", {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  factura_id: { type: DataTypes.INTEGER, allowNull: false },
  denumire: { type: DataTypes.STRING, allowNull: false },
  cantitate: { type: DataTypes.INTEGER, allowNull: false },
  pret_unitar: { type: DataTypes.FLOAT, allowNull: false },
  tva_percent: { type: DataTypes.FLOAT, allowNull: false, defaultValue: 19 },
  detalii: { type: DataTypes.TEXT }, // alte detalii servicii
  valoare_tva: { type: DataTypes.FLOAT },
  valoare_totala: { type: DataTypes.FLOAT }, // se calculează: cantitate * pret_unitar * 1.19
}, {
  timestamps: false,
  freezeTableName: true
});



Factura.hasMany(FacturaItem, {
  foreignKey: 'factura_id',
  onDelete: 'CASCADE',
  hooks: true,
});

FacturaItem.belongsTo(Factura, {
  foreignKey: 'factura_id',
});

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

    const token = jwt.sign({ id: user.id, email: user.email, cui: user.cui }, SECRET_KEY, { expiresIn: '2h' });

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
    if (!["firma", "pfa"].includes(tip)) {
      return res.status(400).json({ message: "Tipul trebuie să fie 'firma' sau 'pfa'." });
    }

    // Validare câmpuri pentru firmă
    if (!nume_firma || !cui) {
      return res.status(400).json({ message: "Nume firmă și CUI sunt obligatorii!" });
    }

    // ✅ Validare CUI între 6 și 9 cifre
    if (!/^\d{6,9}$/.test(cui)) {
      return res.status(400).json({ message: "CUI trebuie să conțină între 6 și 9 cifre." });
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
      nume_firma,
      cui,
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

app.get("/profil", verificaToken, async (req, res) => {
  try {
    const utilizator = await Utilizator.findByPk(req.utilizator.id);
    if (!utilizator) return res.status(404).json({ message: "Utilizator inexistent" });
    res.json(utilizator);
  } catch (err) {
    console.error("Eroare la profil:", err);
    res.status(500).json({ message: "Eroare la server" });
  }
});

app.put('/actualizeaza-profil', verificaToken, async (req, res) => {
  try {
    const utilizator = await Utilizator.findByPk(req.utilizator.id);
    if (!utilizator) return res.status(404).json({ message: "Utilizator inexistent" });

    await utilizator.update(req.body);

    res.json({ message: "Profil actualizat cu succes!", utilizator });
  } catch (err) {
    console.error("Eroare la actualizare profil:", err);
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
    serie_factura,
    modalitate_plata,
    destinatar_cui,
    data_emitere,
    platitor_tva,
    cota_tva,
    banca_emitent,
    servicii
  } = req.body;

  if (!destinatar_cui || !Array.isArray(servicii) || servicii.length === 0) {
    return res.status(400).json({ message: "Date lipsă sau invalide!" });
  }

  try {
    // Calculează următorul număr de factură și chitanță (dacă e cazul)
    const totalFacturi = await Factura.count({ where: { emitent_cui: req.utilizator.cui } });
    const totalChitante = await Factura.count({
      where: {
        emitent_cui: req.utilizator.cui,
        modalitate_plata: 'numerar'
      }
    });

    const numar_factura = totalFacturi + 1;
    const numar_chitanta = modalitate_plata === 'numerar' ? totalChitante + 1 : null;

    // Calculează suma totală
    let suma_totala = 0;
    const elementeFactura = servicii.map((s) => {
      const valoare = s.pret_unitar * s.cantitate;
      const tva = platitor_tva ? valoare * 0.19 : 0;
      const total = valoare + tva;

      suma_totala += total;

      return {
        denumire: s.denumire, 
        detalii: s.detalii,
        cantitate: s.cantitate,
        pret_unitar: s.pret_unitar,
        valoare_tva: tva,
        valoare_totala: total
      };
    });

    // Creează factura
    const factura = await Factura.create({
      serie_factura,
      numar_factura,
      emitent_cui: req.utilizator.cui,
      destinatar_cui,
      data_emitere,
      platitor_tva,
      cota_tva,
      banca_emitent,
      modalitate_plata,
      numar_chitanta,
      suma_totala,
      status: 'draft'
    });

    // Creează liniile facturii
    for (const item of elementeFactura) {
      await FacturaItem.create({
        factura_id: factura.id,
        ...item
      });
    }

    res.status(201).json({
      message: "Factură adăugată cu succes!",
      factura_id: factura.id,
      numar_factura,
      numar_chitanta
    });
  } catch (err) {
    console.error("Eroare creare factură:", err);
    res.status(500).json({ message: "Eroare la server!" });
  }
});

app.get('/facturile-mele', verificaToken, async (req, res) => {
  try {
    const facturi = await Factura.findAll({
      where: { emitent_cui: req.utilizator.cui },
      include: [{ model: FacturaItem }],
      order: [['data_emitere', 'DESC']]
    });

    // Preia și numele destinatarilor
    const destinatari = await Utilizator.findAll({
      where: {
        cui: facturi.map(f => f.destinatar_cui)
      },
      attributes: ['cui', 'nume', 'prenume', 'nume_firma']
    });

    const destinatarMap = Object.fromEntries(destinatari.map(u => [u.cui, u]));

    const facturiCuDestinatar = facturi.map(f => ({
      ...f.toJSON(),
      Destinatar: destinatarMap[f.destinatar_cui] || null
    }));

    res.json(facturiCuDestinatar);
  } catch (err) {
    console.error("Eroare la preluarea facturilor:", err);
    res.status(500).json({ message: "Eroare la server!" });
  }
});


app.get('/urmatorul-numar-document', verificaToken, async (req, res) => {
  try {
    const cui = req.utilizator.cui;

    // Numărul total de facturi emise de acest CUI
    const totalFacturi = await Factura.count({
      where: { emitent_cui: cui }
    });

    // Numărul de chitanțe emise de acest CUI (facturi plătite numerar)
    const totalChitante = await Factura.count({
      where: {
        emitent_cui: cui,
        modalitate_plata: 'numerar'
      }
    });

    res.json({
      urmatorFactura: totalFacturi + 1,
      urmatorChitanta: totalChitante + 1
    });
  } catch (err) {
    console.error("Eroare la calculul numerelor:", err);
    res.status(500).json({ message: "Eroare la server." });
  }
});


app.get('/facturile-primite', verificaToken, async (req, res) => {
  try {
    const facturi = await Factura.findAll({
      where: {
        destinatar_cui: req.utilizator.cui,
        status: { [Sequelize.Op.ne]: 'draft' } // exclude facturile încă nestrimise
      },
      include: [{ model: FacturaItem }],
      order: [['data_emitere', 'DESC']]
    });

    // Preia și numele emitentilor
    const emitenti = await Utilizator.findAll({
      where: {
        cui: facturi.map(f => f.emitent_cui)
      },
      attributes: ['cui', 'nume', 'prenume', 'nume_firma']
    });

    const emitentMap = Object.fromEntries(emitenti.map(u => [u.cui, u]));

    const facturiCuEmitent = facturi.map(f => ({
      ...f.toJSON(),
      Emitent: emitentMap[f.emitent_cui] || null
    }));

    res.json(facturiCuEmitent);
  } catch (err) {
    console.error("Eroare la facturile primite:", err);
    res.status(500).json({ message: "Eroare la server!" });
  }
});

app.delete('/sterge-factura/:id', verificaToken, async (req, res) => {
  const { id } = req.params;

  try {
    const factura = await Factura.findByPk(id);

    if (!factura) {
      return res.status(404).json({ message: "Factura nu există." });
    }

    // Verificare: utilizatorul este emitentul
    if (factura.emitent_cui !== req.utilizator.cui) {
      return res.status(403).json({ message: "Nu aveți dreptul să ștergeți această factură." });
    }

    await factura.destroy();
    res.json({ message: `Factura cu ID ${id} a fost ștearsă.` });
  } catch (err) {
    console.error("Eroare la ștergere factură:", err);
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