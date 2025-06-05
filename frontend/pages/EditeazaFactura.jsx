import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "../styles/AdaugaFactura.css";

function EditeazaFactura() {
  const [prestator, setPrestator] = useState({
    nume_firma: "",
    cui: "",
    numar_onrc: "",
    iban: "",
    banca: "",
    localitate: "",
    cod_postal: "",
    judet: "",
    adresa_completa: "",
    telefon: "",
    email: "",
    platitor_tva: false,
    cota_tva: "",
  });

  const [beneficiar, setBeneficiar] = useState({
    nume_firma: "",
    cui: "",
    numar_onrc: "",
    iban: "",
    banca: "",
    localitate: "",
    cod_postal: "",
    judet: "",
    adresa_completa: "",
    telefon: "",
    email: "",
  });

  const [form, setForm] = useState({
    serie_factura: "",
    data_emitere: "",
    modalitate_plata: "",
    numar_factura: "",
    numar_chitanta: "",
  });

  const [servicii, setServicii] = useState([]);
  const [pasCurent, setPasCurent] = useState(1);
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const { id } = useParams();

  const handleChange = (setFunc, obj, field, value) => {
    setFunc({ ...obj, [field]: value });
  };

  const handleChangeServiciu = (index, field, value) => {
    const update = [...servicii];
    update[index][field] =
      field === "cantitate" || field === "pret_unitar"
        ? parseFloat(value)
        : value;
    setServicii(update);
  };

  const calculeazaTVA = (pret, cantitate) => {
    const valoare = pret * cantitate;
    const tva = prestator.platitor_tva ? valoare * 0.19 : 0;
    return { valoare_tva: tva, valoare_totala: valoare + tva };
  };

  const calculeTotale = () =>
    servicii.reduce(
      (acc, srv) => {
        if (!srv.denumire) return acc;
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

  useEffect(() => {
    if (!token) return navigate("/login");

    const fetchFactura = async () => {
      try {
        const response = await fetch(`http://localhost:3000/factura/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message);

        const e = data.Emitent || {};
        const d = data.Destinatar || {};

        setPrestator({
          nume_firma: data.emitent_nume_firma || "",
          cui: data.emitent_cui || "",
          numar_onrc: data.numar_onrc_emitent || "",
          iban: data.iban_emitent || "",
          banca: data.banca_emitent || "",
          localitate: data.localitate_emitent || "",
          cod_postal: data.cod_postal_emitent || "",
          judet: data.judet_emitent || "",
          adresa_completa: data.adresa_emitent || "",
          telefon: data.telefon_emitent || "",
          email: data.email_emitent || "",
          platitor_tva: data.platitor_tva || false,
          cota_tva: data.cota_tva || "",
        });

        console.log("ONRC primit din backend:", data.numar_onrc_emitent);

        setBeneficiar({
          nume_firma: data.destinatar_nume_firma || "",
          cui: data.destinatar_cui || "",
          numar_onrc: data.numar_onrc_destinatar || "",
          iban: data.iban_destinatar || "",
          banca: data.banca_destinatar || "",
          localitate: data.localitate_destinatar || "",
          cod_postal: data.cod_postal_destinatar || "",
          judet: data.judet_destinatar || "",
          adresa_completa: data.adresa_destinatar || "",
          telefon: data.telefon_destinatar || "",
          email: data.email_destinatar || "",
        });

        setForm({
          serie_factura: data.serie_factura || "",
          data_emitere: data.data_emitere || "",
          modalitate_plata: data.modalitate_plata || "",
          numar_factura: data.numar_factura || "",
          numar_chitanta: data.numar_chitanta || "",
        });

        setServicii(data.FacturaItems || []);
      } catch (err) {
        console.error("Eroare la fetch:", err);
        alert("Eroare la încărcarea facturii.");
        navigate("/pagina-principala");
      }
    };

    fetchFactura();
  }, [token, id, navigate]);

  const handleActualizeazaFactura = async () => {
    try {
      const response = await fetch(
        `http://localhost:3000/actualizeaza-factura/${id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            ...form,
            platitor_tva: prestator.platitor_tva,
            cota_tva: prestator.cota_tva,
            banca_emitent: prestator.banca,
            servicii: servicii.filter((s) => s.denumire?.trim() !== ""),
            ...prestator,
            ...beneficiar,
          }),
        }
      );

      const data = await response.json();
      if (!response.ok) throw new Error(data.message);

      alert("Factura a fost actualizată cu succes!");
      navigate("/pagina-principala");
    } catch (err) {
      console.error("Eroare la actualizare:", err);
      alert("Eroare la actualizarea facturii.");
    }
  };

  const renderInput = (label, field, obj, setFunc) => (
    <div className="camp">
      <label>{label}</label>
      <input
        value={obj[field] || ""}
        onChange={(e) => handleChange(setFunc, obj, field, e.target.value)}
      />
    </div>
  );

  const totaluri = calculeTotale();

  return (
    <div className="pagina-factura">
      <h1>Editează Factura</h1>

      {pasCurent === 1 && (
        <section>
          <h2>Detalii Prestator</h2>
          <div className="linie-formular">
            {renderInput(
              "Denumire firmă",
              "nume_firma",
              prestator,
              setPrestator
            )}
            {renderInput("CUI", "cui", prestator, setPrestator)}
            {renderInput("Număr ONRC", "numar_onrc", prestator, setPrestator)}
          </div>
          <div className="linie-formular">
            {renderInput("Localitate", "localitate", prestator, setPrestator)}
            {renderInput("Cod poștal", "cod_postal", prestator, setPrestator)}
            {renderInput("Județ", "judet", prestator, setPrestator)}
          </div>
          <div className="linie-formular">
            {renderInput(
              "Adresa completă",
              "adresa_completa",
              prestator,
              setPrestator
            )}
            {renderInput("Telefon", "telefon", prestator, setPrestator)}
            {renderInput("Email", "email", prestator, setPrestator)}
          </div>
          <div className="linie-formular">
            {renderInput("IBAN", "iban", prestator, setPrestator)}
            {renderInput("Banca", "banca", prestator, setPrestator)}
            <div className="camp">
              <label>Plătitor TVA</label>
              <select
                value={prestator.platitor_tva ? "da" : "nu"}
                onChange={(e) =>
                  handleChange(
                    setPrestator,
                    prestator,
                    "platitor_tva",
                    e.target.value === "da"
                  )
                }
              >
                <option value="nu">Nu</option>
                <option value="da">Da</option>
              </select>
            </div>
            <div className="camp">
              <label>Cota TVA</label>
              <select
                value={prestator.cota_tva || ""}
                onChange={(e) =>
                  handleChange(
                    setPrestator,
                    prestator,
                    "cota_tva",
                    e.target.value
                  )
                }
              >
                <option value="">Selectează...</option>
                <option value="19">19%</option>
              </select>
            </div>
          </div>
        </section>
      )}

      {pasCurent === 2 && (
        <section>
          <h2>Detalii Beneficiar</h2>
          <div className="linie-formular">
            {renderInput(
              "Denumire firmă",
              "nume_firma",
              beneficiar,
              setBeneficiar
            )}
            {renderInput("CUI", "cui", beneficiar, setBeneficiar)}
            {renderInput("Număr ONRC", "numar_onrc", beneficiar, setBeneficiar)}
          </div>
          <div className="linie-formular">
            {renderInput("Localitate", "localitate", beneficiar, setBeneficiar)}
            {renderInput("Cod poștal", "cod_postal", beneficiar, setBeneficiar)}
            {renderInput("Județ", "judet", beneficiar, setBeneficiar)}
          </div>
          <div className="linie-formular">
            {renderInput(
              "Adresa completă",
              "adresa_completa",
              beneficiar,
              setBeneficiar
            )}
            {renderInput("Telefon", "telefon", beneficiar, setBeneficiar)}
            {renderInput("Email", "email", beneficiar, setBeneficiar)}
            {renderInput("IBAN", "iban", beneficiar, setBeneficiar)}
          </div>
        </section>
      )}

      {pasCurent === 3 && (
        <>
          <section>
            <h2>Detalii Factură</h2>
            <div className="linie-formular">
              {renderInput("Serie factură", "serie_factura", form, setForm)}
              <div className="camp">
                <label>Număr factură</label>
                <input value={form.numar_factura || ""} disabled />
              </div>
              <div className="camp">
                <label>Data emiterii</label>
                <input
                  type="date"
                  value={form.data_emitere || ""}
                  onChange={(e) =>
                    handleChange(setForm, form, "data_emitere", e.target.value)
                  }
                />
              </div>
            </div>
            <div className="linie-formular">
              <div className="camp">
                <label>Metodă de plată</label>
                <select
                  name="modalitate_plata"
                  value={form.modalitate_plata || ""}
                  onChange={(e) =>
                    handleChange(
                      setForm,
                      form,
                      "modalitate_plata",
                      e.target.value
                    )
                  }
                >
                  <option value="">Selectează...</option>
                  <option value="virament">Virament bancar</option>
                  <option value="numerar">Numerar</option>
                </select>
              </div>
              <div className="camp">
                <label>Număr chitanță</label>
                <input value={form.numar_chitanta || ""} disabled />
              </div>
            </div>
          </section>

          <section>
            <h2>Servicii prestate</h2>
            <div className="grid-servicii">
              {servicii.map((srv, idx) => (
                <div key={idx} className="bloc-serviciu">
                  <label>Denumire serviciu</label>
                  <input
                    value={srv.denumire}
                    onChange={(e) =>
                      handleChangeServiciu(idx, "denumire", e.target.value)
                    }
                  />
                  <label>Detalii</label>
                  <input
                    value={srv.detalii}
                    onChange={(e) =>
                      handleChangeServiciu(idx, "detalii", e.target.value)
                    }
                  />
                  <label>Preț unitar</label>
                  <input
                    type="number"
                    value={srv.pret_unitar}
                    onChange={(e) =>
                      handleChangeServiciu(idx, "pret_unitar", e.target.value)
                    }
                  />
                  <label>Cantitate</label>
                  <input
                    type="number"
                    value={srv.cantitate}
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
          <button onClick={() => setPasCurent((p) => p - 1)}>← Înapoi</button>
        )}
        {pasCurent < 3 ? (
          <button onClick={() => setPasCurent((p) => p + 1)}>Înainte →</button>
        ) : (
          <>
            <button
              className="btn-anuleaza"
              onClick={() => navigate("/pagina-principala")}
            >
              Renunță
            </button>
            <button
              className="btn-salveaza"
              onClick={handleActualizeazaFactura}
            >
              Salvează modificări
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default EditeazaFactura;
