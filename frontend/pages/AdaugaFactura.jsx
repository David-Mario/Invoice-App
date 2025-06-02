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
    { descriere: "", detalii: "", cantitate: 1, pret_unitar: 0 },
  ]);
  const [pasCurent, setPasCurent] = useState(1);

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

      {pasCurent === 1 && (
        <section>
          <h2>Detalii Prestator</h2>

          <div className="linie-formular">
            <div className="camp">
              <label>Denumire firmă</label>
              <input
                value={profil.nume_firma || ""}
                placeholder="Denumire firmă"
              />
            </div>
            <div className="camp">
              <label>CUI</label>
              <input value={profil.cui || ""} placeholder="CUI" />
            </div>
            <div className="camp">
              <label>Număr ONRC</label>
              <input value={profil.numar_onrc || ""} placeholder="Număr ONRC" />
            </div>
          </div>

          <div className="linie-formular">
            <div className="camp">
              <label>Plătitor TVA</label>
              <select defaultValue={profil.platitor_tva ? "da" : "nu"}>
                <option value="nu">Nu</option>
                <option value="da">Da</option>
              </select>
            </div>
            <div className="camp">
              <label>Cota TVA</label>
              <select defaultValue="nu_e_cazul">
                <option value="nu_e_cazul">Nu e cazul</option>
                <option value="19">19%</option>
              </select>
            </div>
            <div className="camp">
              <label>IBAN</label>
              <input value={profil.iban || ""} placeholder="IBAN" />
            </div>
            <div className="camp">
              <label>Banca</label>
              <input value={profil.banca || ""} placeholder="Banca" />
            </div>
          </div>

          <div className="linie-formular">
            <div className="camp">
              <label>Localitate</label>
              <input value={profil.localitate || ""} placeholder="Localitate" />
            </div>
            <div className="camp">
              <label>Cod poștal</label>
              <input value={profil.cod_postal || ""} placeholder="Cod poștal" />
            </div>
            <div className="camp">
              <label>Județ</label>
              <input value={profil.judet || ""} placeholder="Județ" />
            </div>
          </div>

          <div className="linie-formular">
            <div className="camp" style={{ flex: 1 }}>
              <label>Adresa completă</label>
              <input
                value={profil.adresa_completa || ""}
                placeholder="Adresa completă"
              />
            </div>
          </div>

          <div className="linie-formular">
            <div className="camp">
              <label>Telefon</label>
              <input value={profil.telefon || ""} placeholder="Telefon" />
            </div>
            <div className="camp">
              <label>Email</label>
              <input value={profil.email || ""} placeholder="Email" />
            </div>
          </div>
        </section>
      )}

      {pasCurent === 2 && (
        <section>
          <h2>Detalii Beneficiar</h2>

          <div className="linie-formular">
            <div className="camp">
              <label>Denumire firmă</label>
              <input
                value={beneficiar.nume_firma || ""}
                placeholder="Denumire firmă"
              />
            </div>
            <div className="camp">
              <label>CUI</label>
              <input value={beneficiar.cui || ""} placeholder="CUI" />
            </div>
            <div className="camp">
              <label>Număr ONRC</label>
              <input
                value={beneficiar.numar_onrc || ""}
                placeholder="Număr ONRC"
              />
            </div>
          </div>

          <div className="linie-formular">
            <div className="camp">
              <label>Localitate</label>
              <input
                value={beneficiar.localitate || ""}
                placeholder="Localitate"
              />
            </div>
            <div className="camp">
              <label>Cod poștal</label>
              <input
                value={beneficiar.cod_postal || ""}
                placeholder="Cod poștal"
              />
            </div>
            <div className="camp">
              <label>Județ</label>
              <input value={beneficiar.judet || ""} placeholder="Județ" />
            </div>
          </div>

          <div className="linie-formular">
            <div className="camp" style={{ flex: 1 }}>
              <label>Adresa completă</label>
              <input
                value={beneficiar.adresa_completa || ""}
                placeholder="Adresa completă"
              />
            </div>
          </div>

          <div className="linie-formular">
            <div className="camp">
              <label>IBAN</label>
              <input value={beneficiar.iban || ""} placeholder="IBAN" />
            </div>
            <div className="camp">
              <label>Telefon</label>
              <input value={beneficiar.telefon || ""} placeholder="Telefon" />
            </div>
            <div className="camp">
              <label>Email</label>
              <input value={beneficiar.email || ""} placeholder="Email" />
            </div>
          </div>
        </section>
      )}

      {pasCurent === 3 && (
        <>
          <section>
            <h2>Detalii Factură</h2>

            <div className="linie-formular">
              <div className="camp">
                <label>Serie factură</label>
                <input placeholder="Serie factură (ex: FA)" />
              </div>
              <div className="camp">
                <label>Număr factură</label>
                <input placeholder="Număr factură (automat)" disabled />
              </div>
              <div className="camp">
                <label>Data emiterii</label>
                <input
                  type="date"
                  value={new Date().toISOString().split("T")[0]}
                  readOnly
                />
              </div>
            </div>

            <div className="linie-formular">
              <div className="camp">
                <label>Metodă de plată</label>
                <select>
                  <option value="virament">Virament bancar</option>
                  <option value="numerar">Numerar</option>
                </select>
              </div>
              <div className="camp">
                <label>Număr chitanță</label>
                <input
                  placeholder="Număr chitanță (automat dacă e numerar)"
                  disabled
                />
              </div>
            </div>
          </section>

          <section>
            <h2>Servicii prestate</h2>
            <div className="grid-servicii">
              {servicii.map((srv, idx) => (
                <div key={idx} className="bloc-serviciu">
                  <label>Denumire serviciu {idx + 1}</label>
                  <input
                    value={srv.descriere}
                    placeholder={`Denumire serviciu ${idx + 1}`}
                    onChange={(e) =>
                      handleChangeServiciu(idx, "descriere", e.target.value)
                    }
                  />

                  <label>Detalii</label>
                  <input
                    value={srv.detalii}
                    placeholder="Alte detalii"
                    onChange={(e) =>
                      handleChangeServiciu(idx, "detalii", e.target.value)
                    }
                  />

                  <label>Preț unitar</label>
                  <input
                    type="number"
                    value={srv.pret_unitar}
                    placeholder="Preț unitar"
                    onChange={(e) =>
                      handleChangeServiciu(idx, "pret_unitar", e.target.value)
                    }
                  />

                  <label>Cantitate</label>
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
            </div>
          </section>

          <section>
            <h2>Totaluri</h2>
            <p>TVA total: RON {totaluri.tva.toFixed(2)}</p>
            <p>Total factură: RON {totaluri.total.toFixed(2)}</p>
          </section>
        </>
      )}

      <div className="butoane-final">
        {pasCurent > 1 && (
          <button onClick={() => setPasCurent((prev) => prev - 1)}>
            ← Înapoi
          </button>
        )}
        {pasCurent < 3 ? (
          <button onClick={() => setPasCurent((prev) => prev + 1)}>
            Înainte →
          </button>
        ) : (
          <>
            <button
              className="btn-anuleaza"
              onClick={() => navigate("/pagina-principala")}
            >
              Anulează
            </button>
            <button className="btn-salveaza" disabled>
              Salvează (în curând)
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default AdaugaFactura;
