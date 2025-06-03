// src/pages/ProfilulMeu.jsx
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
      <h1>Profilul meu</h1>

      <div className="profil-grid">
        <div className="profil-stanga">
          <img src={noPfp} alt="Profil" className="profil-mare" />
        </div>

        <div className="profil-dreapta">
          <h2>
            {editMode ? (
              <>
                <label>Nume</label>
                <input
                  name="nume"
                  value={form.nume || ""}
                  onChange={handleChange}
                />
                <label>Prenume</label>
                <input
                  name="prenume"
                  value={form.prenume || ""}
                  onChange={handleChange}
                />
              </>
            ) : (
              `${profil.nume} ${profil.prenume}`
            )}
          </h2>

          {editMode ? (
            <>
              <label>Email</label>
              <input
                name="email"
                value={form.email || ""}
                onChange={handleChange}
              />
              <label>Telefon</label>
              <input
                name="telefon"
                value={form.telefon || ""}
                onChange={handleChange}
              />
            </>
          ) : (
            <>
              <p>
                <strong>Email:</strong> {profil.email}
              </p>
              <p>
                <strong>Telefon:</strong> {profil.telefon || "–"}
              </p>
            </>
          )}

          <h3>Adresă</h3>
          {editMode ? (
            <>
              <label>Țară</label>
              <input
                name="tara"
                value={form.tara || ""}
                onChange={handleChange}
              />
              <label>Oraș</label>
              <input
                name="oras"
                value={form.oras || ""}
                onChange={handleChange}
              />
              <label>Localitate</label>
              <input
                name="localitate"
                value={form.localitate || ""}
                onChange={handleChange}
              />
              <label>Județ</label>
              <input
                name="judet"
                value={form.judet || ""}
                onChange={handleChange}
              />
              <label>Cod poștal</label>
              <input
                name="cod_postal"
                value={form.cod_postal || ""}
                onChange={handleChange}
              />
              <label>Strada</label>
              <input
                name="strada"
                value={form.strada || ""}
                onChange={handleChange}
              />
              <label>Adresă completă</label>
              <input
                name="adresa_completa"
                value={form.adresa_completa || ""}
                onChange={handleChange}
              />
            </>
          ) : (
            <ul>
              <li>
                <strong>Țară:</strong> {profil.tara || "–"}
              </li>
              <li>
                <strong>Oraș:</strong> {profil.oras || "–"}
              </li>
              <li>
                <strong>Localitate:</strong> {profil.localitate || "–"}
              </li>
              <li>
                <strong>Județ:</strong> {profil.judet || "–"}
              </li>
              <li>
                <strong>Cod poștal:</strong> {profil.cod_postal || "–"}
              </li>
              <li>
                <strong>Strada:</strong> {profil.strada || "–"}
              </li>
              <li>
                <strong>Adresă completă:</strong>{" "}
                {profil.adresa_completa || "–"}
              </li>
            </ul>
          )}

          <h3>Firmă</h3>
          {editMode ? (
            <>
              <label>Nume firmă</label>
              <input
                name="nume_firma"
                value={form.nume_firma || ""}
                onChange={handleChange}
              />
              <label>Tip</label>
              <input
                name="tip"
                value={form.tip || ""}
                onChange={handleChange}
              />
              <label>CUI</label>
              <input
                name="cui"
                value={form.cui || ""}
                onChange={handleChange}
              />
              <label>Număr ONRC</label>
              <input
                name="numar_onrc"
                value={form.numar_onrc || ""}
                onChange={handleChange}
              />
            </>
          ) : (
            <ul>
              <li>
                <strong>{profil.nume_firma}</strong> ({profil.tip})
              </li>
              <li>
                <strong>CUI:</strong> {profil.cui}
              </li>
              <li>
                <strong>Număr ONRC:</strong> {profil.numar_onrc || "–"}
              </li>
            </ul>
          )}
        </div>
      </div>

      <div className="butoane-profil">
        {editMode ? (
          <>
            <button onClick={() => setEditMode(false)}>Renunță</button>
            <button onClick={handleSalvare}>Salvează</button>
          </>
        ) : (
          <>
            <button onClick={() => navigate("/pagina-principala")}>
              ← Înapoi
            </button>
            <button onClick={() => setEditMode(true)}>Editează</button>
            <button onClick={() => navigate("/")}>Delogare</button>
            <button
              onClick={() => setShowConfirmDelete(true)}
              className="btn-danger"
            >
              Șterge cont
            </button>
          </>
        )}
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
