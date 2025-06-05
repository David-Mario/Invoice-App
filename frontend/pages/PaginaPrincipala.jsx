import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/PaginaPrincipala.css";
import settingsIcon from "../images/settings_icon.png";
import noPfp from "../images/no_pfp.png";

function PaginaPrincipala() {
  const [facturi, setFacturi] = useState([]);
  const [facturiPrimite, setFacturiPrimite] = useState([]);
  const [showPopup, setShowPopup] = useState(false);
  const [tabActiv, setTabActiv] = useState("emise");
  const [profil, setProfil] = useState({});
  const [facturaDeSters, setFacturaDeSters] = useState(null);
  const [afiseazaConfirmareStergere, setAfiseazaConfirmareStergere] =
    useState(false);
  const [notificareSucces, setNotificareSucces] = useState(false);
  const [eroare, setEroare] = useState("");
  const [cuiNou, setCuiNou] = useState("");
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
        setProfil(data); // <- păstrezi doar asta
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

  const handleStergeFactura = async () => {
    if (!facturaDeSters) return;

    try {
      const res = await fetch(
        `http://localhost:3000/sterge-factura/${facturaDeSters}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const data = await res.json();
      if (!res.ok) {
        alert(data.message || "Eroare la ștergere!");
      } else {
        setAfiseazaConfirmareStergere(false);
        setFacturaDeSters(null);
        setNotificareSucces(true);
        incarcaFacturi();

        setTimeout(() => setNotificareSucces(false), 3000);
      }
    } catch (err) {
      console.error("Eroare la ștergere:", err);
      alert("Eroare de rețea!");
    }
  };

  return (
    <div className="layout">
      <div className="sidebar">
        <div className="sidebar-content">
          <img src={settingsIcon} alt="Setări" className="icon-settings" />

          <button
            className={`btn-sidebar ${tabActiv === "emise" ? "activ" : ""}`}
            onClick={() => setTabActiv("emise")}
          >
            Facturi emise
          </button>

          <button
            className={`btn-sidebar ${tabActiv === "primite" ? "activ" : ""}`}
            onClick={() => setTabActiv("primite")}
          >
            Facturi primite
          </button>
        </div>
        <div className="sidebar-footer">
          <img
            src={noPfp}
            alt="Profil"
            className="icon-profil"
            onClick={() => navigate("/profil")}
          />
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
          {tabActiv === "emise" ? (
            <>
              <h2>Facturi emise</h2>
              {facturi.length === 0 ? (
                <p className="gol">Nicio factură momentan!</p>
              ) : (
                <>
                  <div className="facturi-head">
                    <span>#ID</span>
                    <span>Servicii</span>
                    <span>Serie+Număr</span>
                    <span>Sumă</span>
                    <span>Status</span>
                    <span>Opțiuni</span>
                  </div>
                  <div className="facturi-lista">
                    {facturi.map((factura) => (
                      <div className="factura-card" key={factura.id}>
                        <div>{factura.id}</div>

                        <div>
                          {factura.FacturaItems?.map(
                            (item) => `${item.denumire}: ${item.detalii}`
                          ).join(", ")}
                        </div>

                        <div>
                          {factura.serie_factura}/{factura.numar_factura}
                        </div>

                        <div>{factura.suma_totala.toFixed(2)} RON</div>

                        <div className={`status ${factura.status}`}>
                          {factura.status}
                        </div>

                        <div className="optiuni">
                          <div className="rand-butoane">
                            <button>Descarcă</button>
                            <button
                              onClick={() =>
                                navigate(`/editeaza-factura/${factura.id}`)
                              }
                            >
                              Editează
                            </button>
                          </div>
                          <div className="rand-butoane">
                            <button>Trimite</button>
                            <button
                              onClick={() => {
                                setFacturaDeSters(factura.id);
                                setAfiseazaConfirmareStergere(true);
                              }}
                            >
                              Șterge
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </>
          ) : (
            <>
              <h2>Facturi primite</h2>
              {facturiPrimite.length === 0 ? (
                <p className="gol">Nicio factură momentan!</p>
              ) : (
                <>
                  <div className="facturi-head">
                    <span>#Cod</span>
                    <span>Emitent</span>
                    <span>Sumă</span>
                    <span>Status</span>
                    <span>Opțiuni</span>
                  </div>
                  <div className="facturi-lista">
                    {facturiPrimite.map((factura) => (
                      <div className="factura-card" key={factura.id}>
                        <div>{factura.id}</div>

                        <div>
                          {factura.FacturaItems?.map(
                            (item) => `${item.denumire}: ${item.detalii}`
                          ).join(", ")}
                        </div>

                        <div>
                          {factura.serie_factura}/{factura.numar_factura}
                        </div>

                        <div>{factura.suma_totala.toFixed(2)} RON</div>

                        <div className="status pending">pending</div>

                        <div className="optiuni">
                          <div className="rand-butoane">
                            <button>Descarcă</button>
                            <button>Plătește</button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </>
          )}
        </div>

        {/* Popup flotant */}
        {showPopup && (
          <div className="popup-overlay">
            <div className="popup-factura">
              <h3>Introduceți CUI-ul beneficiarului</h3>
              <input
                placeholder="CUI client"
                value={cuiNou}
                onChange={(e) => setCuiNou(e.target.value)}
              />
              <div className="butoane-popup">
                <button
                  className="btn-trimite"
                  onClick={async () => {
                    const r = await fetch(`http://localhost:3000/utilizatori`);
                    const data = await r.json();
                    const exista = data.find((u) => u.cui === cuiNou);
                    if (exista) {
                      navigate(`/adauga-factura/${cuiNou}`);
                    } else {
                      setEroare("CUI invalid!");
                      setTimeout(() => setEroare(""), 3000);
                    }
                  }}
                >
                  Continuă
                </button>
                <button
                  className="btn-anuleaza"
                  onClick={() => setShowPopup(false)}
                >
                  Anulează
                </button>
              </div>
              {eroare && <p className="eroare">{eroare}</p>}
            </div>
          </div>
        )}
      </div>

      {afiseazaConfirmareStergere && (
        <div className="popup-overlay">
          <div className="popup-factura">
            <h3>Sigur dorești ștergerea?</h3>
            <div className="butoane-popup">
              <button className="btn-trimite" onClick={handleStergeFactura}>
                Da
              </button>
              <button
                className="btn-anuleaza"
                onClick={() => {
                  setAfiseazaConfirmareStergere(false);
                  setFacturaDeSters(null);
                }}
              >
                Nu
              </button>
            </div>
          </div>
        </div>
      )}
      {notificareSucces && (
        <div className="notificare-succes">Factura ștearsă!</div>
      )}
    </div>
  );
}

export default PaginaPrincipala;
