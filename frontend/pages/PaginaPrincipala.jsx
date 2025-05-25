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

  // const incarcaProfil = () => {
  //   fetch("http://localhost:3000/profil", {
  //     headers: { Authorization: `Bearer ${token}` },
  //   })
  //     .then((r) => r.json())
  //     .then((data) => {
  //       setProfil(data);
  //       setForm((prev) => ({
  //         ...prev,
  //         strada: data.strada || "",
  //         oras: data.oras || "",
  //         cod_postal: data.cod_postal || "",
  //         tara: data.tara || "",
  //       }));
  //     })
  //     .catch((err) => console.error("Eroare la profil:", err));
  // };

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    incarcaFacturi();
    incarcaFacturiPrimite();
    // incarcaProfil();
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
          <img
            src={settingsIcon}
            alt="Setări"
            className="icon-settings"
          />
        </div>
        <div className="sidebar-footer">
          <img src= {noPfp} alt="Profil" className="icon-profil" />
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
                <h4>Adresa emitent</h4>
                <input
                  name="strada"
                  value={form.strada}
                  onChange={handleChange}
                  placeholder="Strada"
                />
                <div className="grid-3">
                  <input
                    name="oras"
                    value={form.oras}
                    onChange={handleChange}
                    placeholder="Oraș"
                  />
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

                <h4>Destinatar</h4>
                <input
                  name="nume"
                  placeholder="Nume client"
                  value={form.nume}
                  onChange={handleChange}
                />
                <input
                  name="destinatarEmail"
                  type="email"
                  placeholder="Email client"
                  value={form.destinatarEmail}
                  onChange={handleChange}
                  required
                />
                <label>Data scadență</label>
                <input
                  name="dataScadenta"
                  type="date"
                  value={form.dataScadenta}
                  onChange={handleChange}
                  required
                />

                <h4>Detalii serviciu</h4>
                <input
                  name="descriere"
                  placeholder="Descriere serviciu/produs"
                  value={form.descriere}
                  onChange={handleChange}
                  required
                />
                <div className="grid-2">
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

                <button type="submit">Trimite factura</button>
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
