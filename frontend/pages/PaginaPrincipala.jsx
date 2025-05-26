import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/PaginaPrincipala.css";
import settingsIcon from "../images/settings_icon.png";
import noPfp from "../images/no_pfp.png";

function PaginaPrincipala() {
  const [facturi, setFacturi] = useState([]);
  const [facturiPrimite, setFacturiPrimite] = useState([]);
  const [showPopup, setShowPopup] = useState(false);
  const [profil, setProfil] = useState({});
  const [form, setForm] = useState({
    destinatarEmail: "",
    nume: "",
    prenume: "",
    destinatarCui: "",
    dataScadenta: "",
    descriere: "",
    cantitate: "",
    pretUnitar: "",
    strada: "",
    oras: "",
    cod_postal: "",
    tara: "",
  });
  const [eroare, setEroare] = useState("");
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const incarcaFacturi = () => {
    fetch("http://localhost:3000/facturile-mele", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((data) => setFacturi(data))
      .catch((err) => console.error("Eroare la facturi:", err));
  };

  const incarcaFacturiPrimite = () => {
    fetch("http://localhost:3000/facturile-primite", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((data) => setFacturiPrimite(data))
      .catch((err) => console.error("Eroare la facturile primite:", err));
  };

  const incarcaProfil = () => {
    fetch("http://localhost:3000/profil", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((data) => {
        setProfil(data);
        setForm((prev) => ({
          ...prev,
          strada: data.strada || "",
          oras: data.oras || "",
          cod_postal: data.cod_postal || "",
          tara: data.tara || "",
        }));
      })
      .catch((err) => console.error("Eroare la profil:", err));
  };

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    incarcaFacturi();
    incarcaFacturiPrimite();
    incarcaProfil();
  }, [navigate]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleCreeazaFactura = async (e) => {
    e.preventDefault();
    try {
      const raspuns = await fetch("http://localhost:3000/adauga-factura", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          destinatarEmail: form.destinatarEmail,
          data_scadenta: form.dataScadenta,
          descriere: form.descriere,
          cantitate: parseInt(form.cantitate),
          pret_unitar: parseFloat(form.pretUnitar),
        }),
      });

      const data = await raspuns.json();
      if (!raspuns.ok) {
        setEroare(data.message || "Eroare necunoscută");
        return;
      }

      setForm({
        destinatarEmail: "",
        nume: "",
        dataScadenta: "",
        descriere: "",
        cantitate: "",
        pretUnitar: "",
        strada: profil.strada || "",
        oras: profil.oras || "",
        cod_postal: profil.cod_postal || "",
        tara: profil.tara || "",
      });
      setEroare("");
      setShowPopup(false);
      incarcaFacturi();
    } catch (err) {
      console.error("Eroare creare factură:", err);
      setEroare("Eroare de rețea");
    }
  };

  return (
    <div className="layout">
      <div className="sidebar">
        <div className="sidebar-content">
          <img src={settingsIcon} alt="Setări" className="icon-settings" />
        </div>
        <div className="sidebar-footer">
          <img src={noPfp} alt="Profil" className="icon-profil" />
        </div>
      </div>
      <div className="pagina-container">
        <header className="pagina-header">
          <h1>Facturi</h1>
          <p>Aveți {facturi.length + facturiPrimite.length} facturi în total</p>
          <button
            className="btn-noua-factura"
            onClick={() => setShowPopup(true)}
          >
            + Factură nouă
          </button>
        </header>

        <div className="container-lista-facturi">
          <h2>Facturi emise</h2>
          {facturi.length === 0 ? (
            <p className="gol">Nicio factură momentan!</p>
          ) : (
            <>
              <div className="facturi-head">
                <span>#Cod</span>
                <span>Scadență</span>
                <span>Destinatar</span>
                <span>Sumă</span>
                <span>Status</span>
              </div>
              <div className="facturi-lista">
                {facturi.map((factura) => (
                  <div className="factura-card" key={factura.id}>
                    <div className="cod-factura">#{factura.cod}</div>
                    <div className="scadenta">
                      {new Date(factura.data_scadenta).toLocaleDateString()}
                    </div>
                    <div className="destinatar">
                      {factura.Destinatar?.nume_firma ||
                        `${factura.Destinatar?.nume} ${factura.Destinatar?.prenume}`}
                    </div>
                    <div className="suma">
                      RON {factura.suma_totala.toFixed(2)}
                    </div>
                    <div className={`status ${factura.status}`}>
                      {factura.status}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          <h2>Facturi de plată</h2>
          {facturiPrimite.length === 0 ? (
            <p className="gol">Nicio factură momentan!</p>
          ) : (
            <>
              <div className="facturi-head">
                <span>#Cod</span>
                <span>Scadență</span>
                <span>Emitent</span>
                <span>Sumă</span>
                <span>Status</span>
              </div>
              <div className="facturi-lista">
                {facturiPrimite.map((factura) => (
                  <div className="factura-card" key={factura.id}>
                    <div className="cod-factura">#{factura.cod}</div>
                    <div className="scadenta">
                      {new Date(factura.data_scadenta).toLocaleDateString()}
                    </div>
                    <div className="destinatar">
                      {factura.Emitent?.nume_firma ||
                        `${factura.Emitent?.nume} ${factura.Emitent?.prenume}`}
                    </div>
                    <div className="suma">
                      RON {factura.suma_totala.toFixed(2)}
                    </div>
                    <div className={`status ${factura.status}`}>
                      {factura.status}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Popup flotant */}
        {showPopup && (
          <div className="popup-overlay">
            <div className="popup-factura">
              <h3>Nouă factură</h3>
              <form onSubmit={handleCreeazaFactura}>
                <h4>Emitent</h4>
                <div className="grid-2-columns">
                  <div className="emitent-col">
                    <input
                      name="strada"
                      value={form.strada}
                      onChange={handleChange}
                      placeholder="Strada"
                    />
                    <input
                      name="oras"
                      value={form.oras}
                      onChange={handleChange}
                      placeholder="Oraș"
                    />
                    <div className="row-2">
                      <input
                        name="cod_postal"
                        value={form.cod_postal}
                        onChange={handleChange}
                        placeholder="Cod poștal"
                      />
                      <input
                        name="tara"
                        value={form.tara}
                        onChange={handleChange}
                        placeholder="Țara"
                      />
                    </div>
                  </div>

                  <div className="emitent-col">
                    <input value={profil.nume} disabled placeholder="Nume" />
                    <input
                      value={profil.prenume}
                      disabled
                      placeholder="Prenume"
                    />
                    <input
                      value={profil.nume_firma}
                      disabled
                      placeholder="Nume firmă"
                    />
                    <input value={profil.cui} disabled placeholder="CUI" />
                  </div>
                </div>
                <h4>Destinatar & Serviciu</h4>
                <div className="grid-2-columns">
                  <div className="emitent-col">
                    <input
                      name="nume"
                      placeholder="Nume client"
                      value={form.nume}
                      onChange={handleChange}
                    />
                    <input
                      name="prenume"
                      placeholder="Prenume client"
                      value={form.prenume}
                      onChange={handleChange}
                    />
                    <input
                      name="destinatarCui"
                      placeholder="CUI client"
                      value={form.destinatarCui}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="emitent-col">
                    <input
                      name="descriere"
                      placeholder="Descriere serviciu/produs"
                      value={form.descriere}
                      onChange={handleChange}
                      required
                    />
                    <div className="row-2">
                      <input
                        name="cantitate"
                        type="number"
                        placeholder="Cantitate"
                        value={form.cantitate}
                        onChange={handleChange}
                        required
                      />
                      <input
                        name="pretUnitar"
                        type="number"
                        placeholder="Preț unitar"
                        value={form.pretUnitar}
                        onChange={handleChange}
                        step="0.01"
                        required
                      />
                    </div>
                  </div>
                </div>
                <div className="butoane-popup">
                  <button type="submit" className="btn-trimite">
                    Trimite factura
                  </button>
                  <button
                    type="button"
                    className="btn-anuleaza"
                    onClick={() => setShowPopup(false)}
                  >
                    Anulează
                  </button>
                </div>
                {eroare && <p className="eroare">{eroare}</p>}
              </form>
              <button className="inchide" onClick={() => setShowPopup(false)}>
                ✖
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default PaginaPrincipala;
