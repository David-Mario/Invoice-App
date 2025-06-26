import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/ProfilulMeu.css";
import noPfp from "../images/no_pfp.png";

function ProfilulMeu() {
  const [profil, setProfil] = useState({});
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState({});
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) return navigate("/login");

    fetch("http://localhost:3000/profil", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((data) => {
        setProfil(data);
        setForm(data); // <== aici inițializezi și formularul
      })
      .catch(() => navigate("/login"));
  }, [navigate, token]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSalvare = async () => {
    try {
      const response = await fetch(
        "http://localhost:3000/actualizeaza-profil",
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(form),
        }
      );

      const data = await response.json();
      if (!response.ok) {
        alert(data.message || "Eroare la actualizare!");
        return;
      }

      setProfil(data.utilizator);
      setEditMode(false);
    } catch (err) {
      alert("Eroare la rețea");
      console.error(err);
    }
  };

  const handleStergeCont = async () => {
    try {
      const response = await fetch(
        `http://localhost:3000/sterge-utilizator/${profil.id}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        const data = await response.json();
        alert(data.message || "Eroare la ștergere!");
        return;
      }

      localStorage.removeItem("token");
      navigate("/");
    } catch (err) {
      alert("Eroare la rețea!");
      console.error(err);
    }
  };

  return (
    <div className="pagina-profil">
      <div className="profil-card profil-card-desktop">
        <div className="profil-sidebar">
          <img src={noPfp} alt="Profil" className="profil-mare" />
          <div className="profil-nume-email">
            <div className="profil-nume">
              {profil.nume || "–"} {profil.prenume || ""}
            </div>
            <div className="profil-email">{profil.email || "–"}</div>
          </div>
          <div className="butoane-profil-vertical">
            {editMode ? (
              <>
                <button
                  className="btn-secondary"
                  onClick={() => setEditMode(false)}
                >
                  Renunță
                </button>
                <button className="btn-primary" onClick={handleSalvare}>
                  Salvează
                </button>
              </>
            ) : (
              <>
                <button
                  className="btn-primary"
                  onClick={() => setEditMode(true)}
                >
                  Editează
                </button>
                <button className="btn-secondary" onClick={() => navigate("/")}>
                  Delogare
                </button>
                <button
                  onClick={() => setShowConfirmDelete(true)}
                  className="btn-danger btn-danger-vertical"
                  style={{ marginTop: "2.5rem" }}
                >
                  Șterge cont
                </button>
              </>
            )}
          </div>
        </div>
        <div className="profil-content">
          <h1 className="profil-titlu">Profilul meu</h1>
          {/* Secțiune Date personale */}
          <h3 className="sectiune-titlu">Date personale</h3>
          {editMode ? (
            <div className="profil-grid-edit">
              <div>
                <label>Nume</label>
                <input
                  name="nume"
                  value={form.nume || ""}
                  onChange={handleChange}
                />
              </div>
              <div>
                <label>Prenume</label>
                <input
                  name="prenume"
                  value={form.prenume || ""}
                  onChange={handleChange}
                />
              </div>
              <div style={{ gridColumn: "1 / span 2" }}>
                <label>Email</label>
                <input
                  name="email"
                  value={form.email || ""}
                  onChange={handleChange}
                />
              </div>
              <div>
                <label>Telefon</label>
                <input
                  name="telefon"
                  value={form.telefon || ""}
                  onChange={handleChange}
                />
              </div>
            </div>
          ) : (
            <div className="profil-campuri">
              <div className="profil-camp">
                <span className="profil-label">Nume:</span> {profil.nume || "–"}
              </div>
              <div className="profil-camp">
                <span className="profil-label">Prenume:</span>{" "}
                {profil.prenume || "–"}
              </div>
              <div className="profil-camp">
                <span className="profil-label">Email:</span>{" "}
                {profil.email || "–"}
              </div>
              <div className="profil-camp">
                <span className="profil-label">Telefon:</span>{" "}
                {profil.telefon || "–"}
              </div>
            </div>
          )}
          {/* Secțiune Adresă */}
          <h3 className="sectiune-titlu">Adresă</h3>
          {editMode ? (
            <div className="profil-grid-edit">
              <div>
                <label>Țară</label>
                <input
                  name="tara"
                  value={form.tara || ""}
                  onChange={handleChange}
                />
              </div>
              <div>
                <label>Oraș</label>
                <input
                  name="oras"
                  value={form.oras || ""}
                  onChange={handleChange}
                />
              </div>
              <div>
                <label>Localitate</label>
                <input
                  name="localitate"
                  value={form.localitate || ""}
                  onChange={handleChange}
                />
              </div>
              <div>
                <label>Județ</label>
                <input
                  name="judet"
                  value={form.judet || ""}
                  onChange={handleChange}
                />
              </div>
              <div>
                <label>Cod poștal</label>
                <input
                  name="cod_postal"
                  value={form.cod_postal || ""}
                  onChange={handleChange}
                />
              </div>
              <div style={{ gridColumn: "1 / span 2" }}>
                <label>Strada</label>
                <input
                  name="strada"
                  value={form.strada || ""}
                  onChange={handleChange}
                />
              </div>
              <div style={{ gridColumn: "1 / span 2" }}>
                <label>Adresă completă</label>
                <input
                  name="adresa_completa"
                  value={form.adresa_completa || ""}
                  onChange={handleChange}
                />
              </div>
            </div>
          ) : (
            <div className="profil-grid-view">
              <div className="profil-camp">
                <span className="profil-label">Țară:</span> {profil.tara || "–"}
              </div>
              <div className="profil-camp">
                <span className="profil-label">Oraș:</span> {profil.oras || "–"}
              </div>
              <div className="profil-camp">
                <span className="profil-label">Localitate:</span>{" "}
                {profil.localitate || "–"}
              </div>
              <div className="profil-camp">
                <span className="profil-label">Județ:</span>{" "}
                {profil.judet || "–"}
              </div>
              <div className="profil-camp">
                <span className="profil-label">Cod poștal:</span>{" "}
                {profil.cod_postal || "–"}
              </div>
              <div className="profil-camp" style={{ gridColumn: "1 / span 2" }}>
                <span className="profil-label">Strada:</span>{" "}
                {profil.strada || "–"}
              </div>
              <div className="profil-camp" style={{ gridColumn: "1 / span 2" }}>
                <span className="profil-label">Adresă completă:</span>{" "}
                {profil.adresa_completa || "–"}
              </div>
            </div>
          )}
          {/* Secțiune Firmă */}
          <h3 className="sectiune-titlu">Firmă</h3>
          {editMode ? (
            <div className="profil-grid-edit">
              <div style={{ gridColumn: "1 / span 2" }}>
                <label>Nume firmă</label>
                <input
                  name="nume_firma"
                  value={form.nume_firma || ""}
                  onChange={handleChange}
                />
              </div>
              <div>
                <label>Tip</label>
                <select
                  name="tip"
                  value={form.tip || ""}
                  onChange={handleChange}
                  style={{
                    width: "100%",
                    padding: "1.1rem 1.2rem",
                    borderRadius: "14px",
                    border: "1.5px solid #cbd5e1",
                    fontSize: "1rem",
                    background: "#f9fafb",
                    color: "#111827",
                    fontFamily: "inherit",
                    fontWeight: 400,
                  }}
                >
                  <option value="">Alege tipul</option>
                  <option value="PFA">PFA</option>
                  <option value="SRL">SRL</option>
                </select>
              </div>
              <div>
                <label>CUI</label>
                <input
                  name="cui"
                  value={form.cui || ""}
                  onChange={handleChange}
                />
              </div>
              <div>
                <label>Număr ONRC</label>
                <input
                  name="numar_onrc"
                  value={form.numar_onrc || ""}
                  onChange={handleChange}
                />
              </div>
            </div>
          ) : (
            <div className="profil-campuri">
              <div className="profil-camp">
                <span className="profil-label">Nume firmă:</span>{" "}
                {profil.nume_firma || "–"}
              </div>
              <div className="profil-camp">
                <span className="profil-label">Tip:</span> {profil.tip || "–"}
              </div>
              <div className="profil-camp">
                <span className="profil-label">CUI:</span> {profil.cui || "–"}
              </div>
              <div className="profil-camp">
                <span className="profil-label">Număr ONRC:</span>{" "}
                {profil.numar_onrc || "–"}
              </div>
            </div>
          )}
        </div>
      </div>
      {showConfirmDelete && (
        <div className="popup-overlay">
          <div className="popup-confirm">
            <h3>Confirmi ștergerea contului?</h3>
            <div className="butoane-popup">
              <button className="btn-danger" onClick={handleStergeCont}>
                Da
              </button>
              <button onClick={() => setShowConfirmDelete(false)}>Nu</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ProfilulMeu;
