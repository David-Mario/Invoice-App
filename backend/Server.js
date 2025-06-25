import express from 'express';
import cors from 'cors';
import { Sequelize, DataTypes } from 'sequelize';
import mysql from 'mysql2/promise';
import jwt from 'jsonwebtoken';
import nodemailer from 'nodemailer';
import PDFDocument from 'pdfkit';
import { genereazaFacturaPDF } from './generateInvoice.js';

const app = express();
app.use(cors());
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


const sequelize = new Sequelize('facturaredb', 'root', 'david', {
  host: 'localhost',
  dialect: 'mysql',
});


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
  iban: { type: DataTypes.STRING, allowNull: true },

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
// 🧾 Factura completă
export const Factura = sequelize.define("Factura", {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },

  // Informații emitent (prestator)
  prestator_cui:        { type: DataTypes.STRING, allowNull: false },
  prestator_nume_firma: { type: DataTypes.STRING },
  numar_onrc_prestator:       { type: DataTypes.STRING },
  iban_prestator:             { type: DataTypes.STRING },
  banca_prestator:            { type: DataTypes.STRING },
  localitate_prestator:       { type: DataTypes.STRING },
  cod_postal_prestator:       { type: DataTypes.STRING },
  judet_prestator:            { type: DataTypes.STRING },
  adresa_prestator:           { type: DataTypes.STRING },
  adresa_completa_prestator:  { type: DataTypes.STRING },
  telefon_prestator:          { type: DataTypes.STRING },
  email_prestator:            { type: DataTypes.STRING },
  tara_prestator:             { type: DataTypes.STRING },
  oras_prestator:             { type: DataTypes.STRING },
  strada_prestator:           { type: DataTypes.STRING },

  // Informații destinatar (beneficiar)
  beneficiar_cui:        { type: DataTypes.STRING, allowNull: false },
  beneficiar_nume_firma: { type: DataTypes.STRING },
  numar_onrc_beneficiar:      { type: DataTypes.STRING },
  iban_beneficiar:            { type: DataTypes.STRING },
  banca_beneficiar:           { type: DataTypes.STRING },
  localitate_beneficiar:      { type: DataTypes.STRING },
  cod_postal_beneficiar:      { type: DataTypes.STRING },
  judet_beneficiar:           { type: DataTypes.STRING },
  adresa_beneficiar:          { type: DataTypes.STRING },
  adresa_completa_beneficiar: { type: DataTypes.STRING },
  telefon_beneficiar:         { type: DataTypes.STRING },
  email_beneficiar:           { type: DataTypes.STRING },

  // Detalii factură
  serie:       { type: DataTypes.STRING(2), allowNull: false },
  numar:       { type: DataTypes.INTEGER, allowNull: false },
  data_emitere:        { type: DataTypes.DATEONLY },
  modalitate_plata:    { type: DataTypes.ENUM('virament', 'numerar'), allowNull: true },
  numar_chitanta:      { type: DataTypes.INTEGER, allowNull: true },

  // TVA și sume
  platitor_tva:        { type: DataTypes.BOOLEAN, defaultValue: false },
  cota_tva:            { type: DataTypes.ENUM('nu_e_cazul', '19'), defaultValue: 'nu_e_cazul' },
  suma_totala:         { type: DataTypes.FLOAT, allowNull: false },

  // Status
  status:              { type: DataTypes.ENUM('draft', 'pending', 'paid'), defaultValue: 'pending' }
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

export const Predictie = sequelize.define("Predictie", {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  utilizator_id: { type: DataTypes.INTEGER, allowNull: false },
  luna: { type: DataTypes.STRING, allowNull: false }, // ex: '2024-09'
  tip: { 
    type: DataTypes.ENUM('venit', 'cheltuiala'), 
    allowNull: false 
  },
  valoare_estimata: { type: DataTypes.FLOAT, allowNull: false }
}, {
  timestamps: true,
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

Factura.belongsTo(Utilizator, { foreignKey: 'prestator_cui', targetKey: 'cui', as: 'Prestator' });
Factura.belongsTo(Utilizator, { foreignKey: 'beneficiar_cui', targetKey: 'cui', as: 'Beneficiar' });
Predictie.belongsTo(Utilizator, {
  foreignKey: 'utilizator_id',
  onDelete: 'CASCADE'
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
    serie,
    data_emitere,
    modalitate_plata,
    platitor_tva,
    cota_tva,
    banca_prestator,
    servicii,

    // Emitent
    prestator_nume_firma,
    prestator_cui,
    numar_onrc_prestator,
    iban_prestator,
    localitate_prestator,
    cod_postal_prestator,
    judet_prestator,
    adresa_prestator,
    telefon_prestator,
    email_prestator,

    // Destinatar
    beneficiar_nume_firma,
    beneficiar_cui,
    numar_onrc_beneficiar,
    iban_beneficiar,
    localitate_beneficiar,
    cod_postal_beneficiar,
    judet_beneficiar,
    adresa_beneficiar,
    telefon_beneficiar,
    email_beneficiar,
  } = req.body;

  if (!beneficiar_cui || !Array.isArray(servicii) || servicii.length === 0) {
    return res.status(400).json({ message: "Date lipsă sau invalide!" });
  }

  try {
    // Validare utilizatori
    const prestator = await Utilizator.findOne({ where: { cui: req.utilizator.cui } });
    const beneficiar = await Utilizator.findOne({ where: { cui: beneficiar_cui } });

    if (!prestator) return res.status(400).json({ message: "Prestator invalid." });
    if (!beneficiar) return res.status(400).json({ message: "Beneficiar invalid." });

    // Numere factură/chitanță
    const totalFacturi = await Factura.count({ where: { prestator_cui: req.utilizator.cui } });
    const totalChitante = await Factura.count({
      where: {
        prestator_cui: req.utilizator.cui,
        modalitate_plata: 'numerar'
      }
    });

    const numar = totalFacturi + 1;
    const numar_chitanta = modalitate_plata === 'numerar' ? totalChitante + 1 : null;

    // Calculează totaluri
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

    // Creează factura completă
    const factura = await Factura.create({
      serie,
      numar,
      numar_chitanta,
      data_emitere,
      modalitate_plata,
      platitor_tva,
      cota_tva,
      banca_prestator,
      suma_totala,
      status: 'draft',

      prestator_nume_firma,
      prestator_cui,
      numar_onrc_prestator,
      iban_prestator,
      localitate_prestator,
      cod_postal_prestator,
      judet_prestator,
      adresa_prestator,
      telefon_prestator,
      email_prestator,

      beneficiar_nume_firma,
      beneficiar_cui,
      numar_onrc_beneficiar,
      iban_beneficiar,
      localitate_beneficiar,
      cod_postal_beneficiar,
      judet_beneficiar,
      adresa_beneficiar,
      telefon_beneficiar,
      email_beneficiar,
    });

    // Adaugă itemii facturii
    for (const item of elementeFactura) {
      await FacturaItem.create({
        factura_id: factura.id,
        ...item
      });
    }

    res.status(201).json({
      message: "Factură adăugată cu succes!",
      factura_id: factura.id,
      numar,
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
      where: { prestator_cui: req.utilizator.cui },
      include: [{ model: FacturaItem }],
      order: [['data_emitere', 'DESC']]
    });

    // Preia și numele destinatarilor
    const beneficiari = await Utilizator.findAll({
      where: {
        cui: facturi.map(f => f.beneficiar_cui)
      }
    });

    const beneficiarMap = Object.fromEntries(beneficiari.map(u => [u.cui, u]));

    const facturiCuBeneficiari = facturi.map(f => ({
      ...f.toJSON(),
      Beneficiar: beneficiarMap[f.beneficiar_cui] || null
    }));

    res.json(facturiCuBeneficiari);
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
      where: { prestator_cui: cui }
    });

    // Numărul de chitanțe emise de acest CUI (facturi plătite numerar)
    const totalChitante = await Factura.count({
      where: {
        prestator_cui: cui,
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
        beneficiar_cui: req.utilizator.cui,
        status: { [Sequelize.Op.ne]: 'draft' } // exclude facturile încă nestrimise
      },
      include: [{ model: FacturaItem }],
      order: [['data_emitere', 'DESC']]
    });

    // Preia și numele emitentilor
    const prestatori = await Utilizator.findAll({
      where: {
        cui: facturi.map(f => f.prestator_cui)
      }
    });

    const prestatoriMap = Object.fromEntries(prestatori.map(u => [u.cui, u]));

    const facturiCuPrestator = facturi.map(f => ({
      ...f.toJSON(),
      Prestator: prestatoriMap[f.prestator_cui] || null
    }));

    res.json(facturiCuPrestator);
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
    if (factura.prestator_cui !== req.utilizator.cui) {
      return res.status(403).json({ message: "Nu aveți dreptul să ștergeți această factură." });
    }

    await factura.destroy();
    res.json({ message: `Factura cu ID ${id} a fost ștearsă.` });
  } catch (err) {
    console.error("Eroare la ștergere factură:", err);
    res.status(500).json({ message: "Eroare la server!" });
  }
});


app.get('/factura/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const factura = await Factura.findByPk(id, {
      include: [
        FacturaItem,
        { model: Utilizator, as: "Prestator", attributes: { exclude: ["parola", "cod_verificare"] } },
        { model: Utilizator, as: "Beneficiar", attributes: { exclude: ["parola", "cod_verificare"] } }
      ]
    });

    if (!factura) return res.status(404).json({ message: "Factura nu există." });

    const beneficiar = await Utilizator.findOne({ where: { cui: factura.beneficiar_cui } });
    const prestator = await Utilizator.findOne({ where: { cui: factura.prestator_cui } });

    res.json({
      ...factura.toJSON(),
      Beneficiar: beneficiar || null,
      Prestator: prestator || null
    });
  } catch (err) {
    console.error("Eroare la preluarea facturii:", err);
    res.status(500).json({ message: "Eroare la server!" });
  }
});


// http://localhost:3000/toate-facturile
app.get('/toate-facturile', async (req, res) => {
  try {
    const facturi = await Factura.findAll({
      include: [
        { model: FacturaItem },
      ],
      order: [['data_emitere', 'DESC']]
    });

    // Preluăm și informații despre emitent + destinatar
    const cuiuri = Array.from(
      new Set(facturi.flatMap(f => [f.prestator_cui, f.beneficiar_cui]))
    );

    const utilizatori = await Utilizator.findAll({
      where: { cui: cuiuri }
    });

    const map = Object.fromEntries(utilizatori.map(u => [u.cui, u]));

    const rezultat = facturi.map(f => ({
      ...f.toJSON(),
      Prestator: map[f.prestator_cui] || null,
      Beneficiar: map[f.beneficiar_cui] || null
    }));

    res.json(rezultat);
  } catch (err) {
    console.error("Eroare la toate facturile:", err);
    res.status(500).json({ message: "Eroare la server!" });
  }
});



app.put('/actualizeaza-factura/:id', verificaToken, async (req, res) => {
  const facturaId = req.params.id;
  const {
  data_emitere,
  platitor_tva,
  cota_tva,
  banca_prestator,
  modalitate_plata,
  servicii,
  prestator_nume_firma,
  beneficiar_nume_firma,
  prestator_cui,
  numar_onrc_prestator,
  iban_prestator,
  localitate_prestator,
  cod_postal_prestator,
  judet_prestator,
  adresa_prestator,
  telefon_prestator,
  email_prestator,
  beneficiar_cui,
  numar_onrc_beneficiar,
  iban_beneficiar,
  localitate_beneficiar,
  cod_postal_beneficiar,
  judet_beneficiar,
  adresa_beneficiar,
  telefon_beneficiar,
  email_beneficiar,
} = req.body;

  try {
    const factura = await Factura.findByPk(facturaId);
    if (!factura) {
      return res.status(404).json({ message: "Factura nu există." });
    }

    if (factura.prestator_cui !== req.utilizator.cui) {
      return res.status(403).json({ message: "Nu aveți dreptul să editați această factură." });
    }

    // actualizare factură
    await factura.update({
  data_emitere,
  platitor_tva,
  cota_tva,
  banca_prestator,
  modalitate_plata,
  suma_totala: 0,

  prestator_nume_firma,
  prestator_cui,
  numar_onrc_prestator,
  iban_prestator,
  localitate_prestator,
  cod_postal_prestator,
  judet_prestator,
  adresa_prestator,
  telefon_prestator,
  email_prestator,

  beneficiar_nume_firma,
  beneficiar_cui,
  numar_onrc_beneficiar,
  iban_beneficiar,
  localitate_beneficiar,
  cod_postal_beneficiar,
  judet_beneficiar,
  adresa_beneficiar,
  telefon_beneficiar,
  email_beneficiar,
});

    // șterge itemii vechi
    await FacturaItem.destroy({ where: { factura_id: facturaId } });

    // adaugă itemii noi
    let suma_totala = 0;
    for (const s of servicii) {
      const valoare = s.pret_unitar * s.cantitate;
      const tva = platitor_tva ? valoare * 0.19 : 0;
      const total = valoare + tva;

      suma_totala += total;

      await FacturaItem.create({
        factura_id: facturaId,
        denumire: s.denumire,
        detalii: s.detalii,
        cantitate: s.cantitate,
        pret_unitar: s.pret_unitar,
        valoare_tva: tva,
        valoare_totala: total
      });
    }

    await factura.update({ suma_totala });

    res.json({ message: "Factura actualizată cu succes." });
  } catch (err) {
    console.error("Eroare la actualizare factură:", err);
    res.status(500).json({ message: "Eroare la server." });
  }
});

app.put('/trimite-factura/:id', verificaToken, async (req, res) => {
  const { id } = req.params;

  try {
    const factura = await Factura.findByPk(id);

    if (!factura) return res.status(404).json({ message: "Factura nu există." });
    if (factura.prestator_cui !== req.utilizator.cui) {
      return res.status(403).json({ message: "Nu ai dreptul să trimiți această factură." });
    }

    if (factura.status !== 'draft') {
      return res.status(400).json({ message: "Factura a fost deja trimisă." });
    }

    await factura.update({ status: 'pending' });

    // Trimite email beneficiarului
    if (factura.email_beneficiar) {
      await transporter.sendMail({
        from: 'onlineinvoiceapp@gmail.com',
        to: factura.email_beneficiar,
        subject: 'Ați primit o nouă factură',
        text: `Ați primit o nouă factură de la ${factura.prestator_nume_firma}. Vă rugăm să o vizualizați în platforma de e-facturare.`
      });
    }

    res.json({ message: "Factura a fost trimisă cu succes!" });
  } catch (err) {
    console.error("Eroare la trimiterea facturii:", err);
    res.status(500).json({ message: "Eroare la server." });
  }
});


app.get('/prestator-date', verificaToken, async (req, res) => {
  try {
    const utilizator = await Utilizator.findByPk(req.utilizator.id);
    if (!utilizator) return res.status(404).json({ message: "Utilizator inexistent" });

    res.json(utilizator);
  } catch (err) {
    console.error("Eroare la prestator-date:", err);
    res.status(500).json({ message: "Eroare la server." });
  }
});

app.get('/beneficiar-date/:cui', async (req, res) => {
  const { cui } = req.params;
  try {
    const utilizator = await Utilizator.findOne({ where: { cui } });
    if (!utilizator) return res.status(404).json({ message: "Beneficiar inexistent" });

    res.json(utilizator);
  } catch (err) {
    console.error("Eroare la beneficiar-date:", err);
    res.status(500).json({ message: "Eroare la server." });
  }
});


// app.get('/generare-pdf/:id', async (req, res) => {
//   const { id } = req.params;
//   const { download } = req.query;

//   const factura = await Factura.findByPk(id, {
//     include: [FacturaItem]
//   });

//   if (!factura) return res.status(404).send("Factura nu există.");

//   const doc = new PDFDocument();

//   if (download) {
//     res.setHeader('Content-disposition', `attachment; filename=factura-${factura.id}.pdf`);
//   }
//   res.setHeader('Content-type', 'application/pdf');
//   doc.pipe(res);

//   // Ex: generează antet, servicii, totaluri
//   doc.fontSize(18).text(`Factura #${factura.serie}/${factura.numar}`, { align: 'center' });
//   doc.moveDown();
//   doc.fontSize(12).text(`Emitent: ${factura.prestator_nume_firma} (${factura.prestator_cui})`);
//   doc.text(`Destinatar: ${factura.beneficiar_nume_firma} (${factura.beneficiar_cui})`);
//   doc.moveDown();

//   factura.FacturaItems.forEach((item, i) => {
//     doc.text(`${i + 1}. ${item.denumire} - ${item.detalii} - ${item.cantitate} x ${item.pret_unitar} = ${item.valoare_totala.toFixed(2)} RON`);
//   });

//   doc.moveDown().fontSize(14).text(`Total: ${factura.suma_totala.toFixed(2)} RON`, { align: 'right' });

//   if (factura.modalitate_plata === 'numerar') {
//     doc.addPage().fontSize(16).text("CHITANȚĂ", { align: 'center' });
//     doc.moveDown().fontSize(12).text(`Am primit suma de ${factura.suma_totala} lei de la ${factura.beneficiar_nume_firma}, reprezentând plata în numerar.`);
//   }

//   doc.end();
// });


// app.get('/generare-pdf/:id', async (req, res) => {
//   const { id } = req.params;
//   const { download } = req.query;

//   const factura = await Factura.findByPk(id, {
//     include: [FacturaItem]
//   });

//   if (!factura) return res.status(404).send("Factura nu există.");

//   const doc = new PDFDocument({ size: "A4", margin: 40 });

//   if (download) {
//     res.setHeader('Content-disposition', `attachment; filename=factura-${factura.id}.pdf`);
//   }
//   res.setHeader('Content-type', 'application/pdf');
//   doc.pipe(res);

//   // ============ Antet general ============
//   doc.fontSize(20).text("Factura", { align: "center" });
//   doc.moveDown();

  // ============ Furnizor & Client ============
//   doc.fontSize(12).text("Furnizor", { underline: true });
//   doc.text(factura.prestator_nume_firma);
//   doc.text(`CUI/CIF: ${factura.prestator_cui}    R.C.: ${factura.numar_onrc_prestator || "-"}`);
//   doc.text(`Adresa: ${factura.adresa_completa_prestator || factura.adresa_prestator || "-"}`);
//   doc.text(`IBAN: ${factura.iban_prestator || "-"}`);
//   doc.text(`Banca: ${factura.banca_prestator || "-"}`);
//   doc.moveDown();

//   doc.fontSize(12).text("Client", { underline: true });
//   doc.text(factura.beneficiar_nume_firma);
//   doc.text(`CUI/CIF: ${factura.beneficiar_cui}    R.C.: ${factura.numar_onrc_beneficiar || "-"}`);
//   doc.text(`Adresa: ${factura.adresa_completa_beneficiar || factura.adresa_beneficiar || "-"}`);
//   doc.moveDown();

//   // ============ Detalii Factura ============
//   doc.text(`FACTURA`, { align: "center", underline: true });
//   doc.text(`Serie ${factura.serie}    Număr ${factura.numar}`);
//   doc.text(`Data ${factura.data_emitere}`);
//   doc.moveDown();

//   // ============ Tabel produse ============
//   doc.text("-RON-", { align: "center" });
//   doc.moveDown();

//   doc.text("Nr.crt.  Produse / Servicii                               Cantitate   Pret unitar   Valoare", { continued: false });
//   doc.moveTo(doc.x, doc.y).lineTo(doc.page.width - doc.page.margins.right, doc.y).stroke();

//   factura.FacturaItems.forEach((item, idx) => {
//     const linie = `${idx + 1}. ${item.denumire} - ${item.detalii}`;
//     doc.text(`${linie}\n              ${item.cantitate}          ${item.pret_unitar}           ${item.valoare_totala.toFixed(2)} RON`);
//   });

//   doc.moveDown();
//   doc.fontSize(10).text("Factura valabilă fără semnătură și ștampilă conform cu art. 319 alin. 29 din Legea 227/2015 privind Codul fiscal.");
//   doc.moveDown();

//   doc.fontSize(12).text("Datele furnizorului:");
//   doc.text(`${factura.prestator_nume_firma}`);
//   doc.text(`C.I.: -`);

//   doc.moveDown();
//   doc.text("Date privind expediția:");
//   doc.text("Numele delegatului:");
//   doc.text("C.I. seria:        nr:");
//   doc.text("Mijlocul de transport:");
//   doc.text("Expedierea s-a făcut în prezența noastră la data de:           ora:");

//   doc.moveDown();
//   doc.fontSize(14).text(`Valoare factură: ${factura.suma_totala.toFixed(2)} RON`);
//   doc.text(`Semnătura de primire:`);
//   doc.text(`VALOAREA TOTALĂ: ${factura.suma_totala.toFixed(2)} RON`);
  
//   // ============ Chitanță, dacă plata este numerar ============
//   if (factura.modalitate_plata === 'numerar') {
//     doc.addPage();
//     doc.fontSize(16).text("CHITANȚĂ", { align: "center" });
//     doc.moveDown();

//     doc.fontSize(12).text(`Unitatea`);
//     doc.text(`${factura.prestator_nume_firma}`);
//     doc.text(`CUI/CIF: ${factura.prestator_cui}    R.C.: ${factura.numar_onrc_prestator || "-"}`);
//     doc.text(`Adresa: ${factura.adresa_completa_prestator || factura.adresa_prestator || "-"}`);
//     doc.text(`IBAN: ${factura.iban_prestator || "-"}`);
//     doc.text(`Banca: ${factura.banca_prestator || "-"}`);
//     doc.moveDown();

//     doc.text(`Serie ${factura.serie}    Număr ${factura.numar_chitanta}`);
//     doc.text(`Data ${factura.data_emitere}`);
//     doc.moveDown();

//     doc.text(`Am primit de la ${factura.beneficiar_nume_firma}, CUI/CIF ${factura.beneficiar_cui}`);
//     doc.text(`Suma de ${factura.suma_totala.toFixed(2)} lei, adică ${convertNumberToWords(factura.suma_totala)} lei,`);
//     doc.text(`reprezentând contravaloarea facturii ${factura.serie} ${factura.numar} din ${factura.data_emitere}.`);
//     doc.moveDown();

//     doc.text("CASIER,");
//   }

//   doc.end();
// });

// function convertNumberToWords(n) {
//   const formatter = new Intl.NumberFormat("ro-RO", { style: "currency", currency: "RON" });
//   const text = formatter.format(n).replace("RON", "").trim();
//   return text.replace(",", " și"); // ex: 112,50 => "112 și 50 bani"
// }

app.get('/generare-pdf/:id', async (req, res) => {
  const { id } = req.params;
  const { download } = req.query;

  const factura = await Factura.findByPk(id, {
    include: [FacturaItem]
  });
  if (!factura) return res.status(404).send("Factura nu există.");

  if (download) {
    res.setHeader('Content-Disposition', `attachment; filename=factura-${factura.id}.pdf`);
  }

  await genereazaFacturaPDF(factura, factura.FacturaItems, factura.modalitate_plata === 'numerar', res);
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