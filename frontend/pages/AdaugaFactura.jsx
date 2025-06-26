import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "../styles/AdaugaFactura.css";

function AdaugaFactura() {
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
    cota_tva: "nu_e_cazul",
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
    serie: "",
    data_emitere: new Date().toISOString().split("T")[0],
    modalitate_plata: "",
  });
  const [numarFactura, setNumarFactura] = useState(null);
  const [numarChitanta, setNumarChitanta] = useState(null);
  const [servicii, setServicii] = useState([
    { denumire: "", detalii: "", cantitate: 1, pret_unitar: 0 },
    { denumire: "", detalii: "", cantitate: 1, pret_unitar: 0 },
    { denumire: "", detalii: "", cantitate: 1, pret_unitar: 0 },
    { denumire: "", detalii: "", cantitate: 1, pret_unitar: 0 },
  ]);
  const [pasCurent, setPasCurent] = useState(1);
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const { cui: beneficiarCui } = useParams();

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

    const fetchDate = async () => {
      try {
        // ➤ Date prestator
        const r1 = await fetch("http://localhost:3000/prestator-date", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const prestatorData = await r1.json();
        setPrestator(prestatorData);

        // ➤ Numere documente
        const r2 = await fetch(
          "http://localhost:3000/urmatorul-numar-document",
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        const docData = await r2.json();
        setNumarFactura(docData.urmatorFactura);
        setNumarChitanta(docData.urmatorChitanta);

        // ➤ Date beneficiar
        const r3 = await fetch(
          `http://localhost:3000/beneficiar-date/${beneficiarCui}`
        );
        if (!r3.ok) return navigate("/pagina-principala");

        const beneficiarData = await r3.json();
        setBeneficiar(beneficiarData);
      } catch (err) {
        console.error("Eroare la inițializare:", err);
        alert("Eroare la încărcarea datelor.");
      }
    };

    fetchDate();
  }, [token, navigate, beneficiarCui]);

  const totaluri = calculeTotale();

  const renderInput = (label, field, obj, setFunc, placeholder = "") => (
    <div className="camp">
      <label>{label}</label>
      <input
        value={obj[field] || ""}
        placeholder={placeholder || label}
        onChange={(e) => handleChange(setFunc, obj, field, e.target.value)}
      />
    </div>
  );

  const handleSalveazaFactura = async () => {
    const serieInput = document.querySelector('input[name="serie"]');
    const metodaSelect = document.querySelector(
      'select[name="modalitate_plata"]'
    );

    const serie = serieInput?.value?.trim();
    const modalitate_plata = metodaSelect?.value;

    // if (!serie || !modalitate_plata) {
    //   alert("Completează seria și metoda de plată.");
    //   return;
    // }

    // const serviciiValide = servicii.filter((s) => s.denumire?.trim() !== "");
    // if (serviciiValide.length === 0) {
    //   alert("Adaugă cel puțin un serviciu!");
    //   return;
    // }

    const serviciiValide = Array.isArray(servicii)
      ? servicii.filter((s) => s.denumire?.trim())
      : [];

    const dateFactura = {
      // date generale
      serie,
      numar: numarFactura,
      numar_chitanta: numarChitanta,
      data_emitere: form.data_emitere,
      modalitate_plata,

      // prestator (emitent)
      prestator_nume_firma: prestator.nume_firma,
      prestator_cui: prestator.cui,
      numar_onrc_prestator: prestator.numar_onrc,
      iban_prestator: prestator.iban,
      banca_prestator: prestator.banca,
      localitate_prestator: prestator.localitate,
      cod_postal_prestator: prestator.cod_postal,
      judet_prestator: prestator.judet,
      adresa_prestator: prestator.adresa_completa,
      telefon_prestator: prestator.telefon,
      email_prestator: prestator.email,
      platitor_tva: prestator.platitor_tva,
      cota_tva: prestator.cota_tva,

      // beneficiar (destinatar)
      beneficiar_nume_firma: beneficiar.nume_firma,
      beneficiar_cui: beneficiar.cui,
      numar_onrc_beneficiar: beneficiar.numar_onrc,
      iban_beneficiar: beneficiar.iban,
      banca_beneficiar: beneficiar.banca,
      localitate_beneficiar: beneficiar.localitate,
      cod_postal_beneficiar: beneficiar.cod_postal,
      judet_beneficiar: beneficiar.judet,
      adresa_beneficiar: beneficiar.adresa_completa,
      telefon_beneficiar: beneficiar.telefon,
      email_beneficiar: beneficiar.email,

      // servicii
      servicii: serviciiValide,
    };

    try {
      const response = await fetch("http://localhost:3000/adauga-factura", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(dateFactura),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Eroare la salvare.");
        return;
      }

      alert("Factura a fost salvată ca draft!");
      navigate("/pagina-principala");
    } catch (err) {
      console.error("Eroare salvare:", err);
      alert("Eroare la rețea.");
    }
  };

  return (
    <div className="pagina-factura">
      <h1>Creare Factură</h1>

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
                value={prestator.cota_tva || "nu_e_cazul"}
                onChange={(e) =>
                  handleChange(
                    setPrestator,
                    prestator,
                    "cota_tva",
                    e.target.value
                  )
                }
              >
                <option value="nu_e_cazul">Nu e cazul</option>
                <option value="19">19%</option>
              </select>
            </div>
            {renderInput("IBAN", "iban", prestator, setPrestator)}
            {renderInput("Banca", "banca", prestator, setPrestator)}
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
          </div>
          <div className="linie-formular">
            {renderInput("Telefon", "telefon", prestator, setPrestator)}
            {renderInput("Email", "email", prestator, setPrestator)}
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
          </div>
          <div className="linie-formular">
            {renderInput("IBAN", "iban", beneficiar, setBeneficiar)}
            {renderInput("Telefon", "telefon", beneficiar, setBeneficiar)}
            {renderInput("Email", "email", beneficiar, setBeneficiar)}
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
                <input
                  name="serie"
                  value={form.serie || ""}
                  placeholder="Serie factură (ex: FA)"
                  onChange={(e) =>
                    handleChange(setForm, form, "serie", e.target.value)
                  }
                />
              </div>
              <div className="camp">
                <label>Număr factură</label>
                <input
                  value={numarFactura || ""}
                  placeholder="Număr factură"
                  disabled
                />
              </div>
              <div className="camp">
                <label>Data emiterii</label>
                <input
                  type="date"
                  value={
                    form.data_emitere || new Date().toISOString().split("T")[0]
                  }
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
                <input
                  value={numarChitanta || ""}
                  placeholder="Număr chitanță (dacă e numerar)"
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
              Anulează
            </button>
            <button className="btn-salveaza" onClick={handleSalveazaFactura}>
              Salvează
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default AdaugaFactura;
