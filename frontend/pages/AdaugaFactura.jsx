import { useEffect, useState } from "react";
import { useNavigate, useLocation, useParams } from "react-router-dom";
import "../styles/AdaugaFactura.css";

function AdaugaFactura() {
  const [profil, setProfil] = useState({});
  const [beneficiar, setBeneficiar] = useState({});
  const [servicii, setServicii] = useState([
    { descriere: "", detalii: "", cantitate: 1, pret_unitar: 0 },
    { descriere: "", detalii: "", cantitate: 1, pret_unitar: 0 },
    { descriere: "", detalii: "", cantitate: 1, pret_unitar: 0 },
  ]);

  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const { cui: beneficiarCui } = useParams();

  const calculeazaTVA = (pret, cantitate) => {
    const valoare = pret * cantitate;
    const tva = valoare * 0.19;
    return { valoare_tva: tva, valoare_totala: valoare + tva };
  };

  const handleChangeServiciu = (index, field, value) => {
    const update = [...servicii];
    update[index][field] =
      field === "cantitate" || field === "pret_unitar"
        ? parseFloat(value)
        : value;
    setServicii(update);
  };

  const calculeTotale = () => {
    return servicii.reduce(
      (acc, srv) => {
        if (!srv.descriere) return acc;
        const { valoare_tva, valoare_totala } = calculeazaTVA(
          srv.pret_unitar,
          srv.cantitate
        );
        acc.tva += valoare_tva;
        acc.total += valoare_totala;
        return acc;
      },
      { tva: 0, total: 0 }
    );
  };

  useEffect(() => {
    if (!token) return navigate("/login");

    fetch("http://localhost:3000/profil", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((data) => setProfil(data));

    fetch(`http://localhost:3000/utilizatori`)
      .then((r) => r.json())
      .then((users) => {
        const gasit = users.find((u) => u.cui === beneficiarCui);
        if (!gasit) return navigate("/pagina-principala");
        setBeneficiar(gasit);
      });
  }, [token, navigate, beneficiarCui]);

  const totaluri = calculeTotale();

  return (
    <div className="pagina-factura">
      <h1>Creare Factură</h1>

      <section>
        <h2>Detalii Prestator</h2>
        <input value={profil.nume_firma || ""} placeholder="Denumire firmă" />
        <input value={profil.cui || ""} placeholder="CUI" />
        <input value={profil.numar_onrc || ""} placeholder="Număr ONRC" />
        <select defaultValue={profil.platitor_tva ? "da" : "nu"}>
          <option value="nu">Plătitor TVA: Nu</option>
          <option value="da">Plătitor TVA: Da</option>
        </select>
        <select defaultValue="nu_e_cazul">
          <option value="nu_e_cazul">Cota TVA: Nu e cazul</option>
          <option value="19">Cota TVA: 19%</option>
        </select>
        <input value={profil.iban || ""} placeholder="IBAN" />
        <input value={profil.banca || ""} placeholder="Banca" />
        <input value={profil.localitate || ""} placeholder="Localitate" />
        <input
          value={profil.adresa_completa || ""}
          placeholder="Adresa completă"
        />
        <input value={profil.cod_postal || ""} placeholder="Cod poștal" />
        <input value={profil.judet || ""} placeholder="Județ" />
        <input value={profil.telefon || ""} placeholder="Telefon" />
        <input value={profil.email || ""} placeholder="Email" />
      </section>

      <section>
        <h2>Detalii Beneficiar</h2>
        <input
          value={beneficiar.nume_firma || ""}
          placeholder="Denumire firmă"
        />
        <input value={beneficiar.cui || ""} placeholder="CUI" />
        <input value={beneficiar.numar_onrc || ""} placeholder="Număr ONRC" />
        <input value={beneficiar.localitate || ""} placeholder="Localitate" />
        <input
          value={beneficiar.adresa_completa || ""}
          placeholder="Adresa completă"
        />
        <input value={beneficiar.cod_postal || ""} placeholder="Cod poștal" />
        <input value={beneficiar.judet || ""} placeholder="Județ" />
        <input value={beneficiar.iban || ""} placeholder="IBAN" />
        <input value={beneficiar.telefon || ""} placeholder="Telefon" />
        <input value={beneficiar.email || ""} placeholder="Email" />
      </section>

      <section>
        <h2>Detalii Factură</h2>
        <input placeholder="Serie factură (ex: FA)" />
        <input placeholder="Număr factură (automat)" disabled />
        <input
          type="date"
          value={new Date().toISOString().split("T")[0]}
          readOnly
        />
        <select>
          <option value="virament">Virament bancar</option>
          <option value="numerar">Numerar</option>
        </select>
        <input placeholder="Număr chitanță (automat dacă e numerar)" disabled />
      </section>

      <section>
        <h2>Servicii prestate</h2>
        {servicii.map((srv, idx) => (
          <div key={idx} className="bloc-serviciu">
            <input
              value={srv.descriere}
              placeholder={`Denumire serviciu ${idx + 1}`}
              onChange={(e) =>
                handleChangeServiciu(idx, "descriere", e.target.value)
              }
            />
            <input
              value={srv.detalii}
              placeholder="Alte detalii"
              onChange={(e) =>
                handleChangeServiciu(idx, "detalii", e.target.value)
              }
            />
            <input
              type="number"
              value={srv.pret_unitar}
              placeholder="Preț unitar"
              onChange={(e) =>
                handleChangeServiciu(idx, "pret_unitar", e.target.value)
              }
            />
            <input
              type="number"
              value={srv.cantitate}
              placeholder="Cantitate"
              onChange={(e) =>
                handleChangeServiciu(idx, "cantitate", e.target.value)
              }
            />
          </div>
        ))}
      </section>

      <section>
        <h2>Totaluri</h2>
        <p>TVA total: RON {totaluri.tva.toFixed(2)}</p>
        <p>Total factură: RON {totaluri.total.toFixed(2)}</p>
      </section>

      <div className="butoane-final">
        <button
          className="btn-anuleaza"
          onClick={() => navigate("/pagina-principala")}
        >
          Anulează
        </button>
        <button className="btn-salveaza" disabled>
          Salvează (în curând)
        </button>
      </div>
    </div>
  );
}

export default AdaugaFactura;
