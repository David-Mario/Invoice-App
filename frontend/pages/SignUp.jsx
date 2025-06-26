import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/SignUp.css";

function SignUp() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    nume: "",
    prenume: "",
    email: "",
    parola: "",
    confirmaParola: "",
    tip: "firma",
    nume_firma: "",
    cui: "",
    cod: "",
  });
  const [codTrimis, setCodTrimis] = useState(false);
  const [mesaj, setMesaj] = useState({ text: "", tip: "" });
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    // Required fields validation
    if (!form.nume.trim()) newErrors.nume = "Numele este obligatoriu";
    if (!form.prenume.trim()) newErrors.prenume = "Prenumele este obligatoriu";
    if (!form.email.trim()) newErrors.email = "Email-ul este obligatoriu";
    if (!form.parola.trim()) newErrors.parola = "Parola este obligatorie";
    if (!form.confirmaParola.trim())
      newErrors.confirmaParola = "Confirmarea parolei este obligatorie";

    // Email validation
    if (form.email.trim() && !/\S+@\S+\.\S+/.test(form.email)) {
      newErrors.email = "Email-ul nu este valid";
    }

    // Password validation
    // if (form.parola.trim() && form.parola.length < 6) {
    //   newErrors.parola = "Parola trebuie să aibă cel puțin 6 caractere";
    // }

    // Password confirmation validation
    if (
      form.parola.trim() &&
      form.confirmaParola.trim() &&
      form.parola !== form.confirmaParola
    ) {
      newErrors.confirmaParola = "Parolele nu se potrivesc";
    }

    // Company/PFA fields validation
    if (form.tip === "firma" || form.tip === "pfa") {
      if (!form.nume_firma.trim())
        newErrors.nume_firma = "Numele firmei/PFA este obligatoriu";
      if (!form.cui.trim()) newErrors.cui = "CUI/CIF este obligatoriu";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const afiseazaMesaj = (text, tip) => {
    setMesaj({ text, tip });
    setTimeout(() => setMesaj({ text: "", tip: "" }), 3000);
  };

  const trimiteCod = async () => {
    if (!validateForm()) {
      afiseazaMesaj(
        "Te rog completează toate câmpurile obligatorii!",
        "eroare"
      );
      return;
    }

    try {
      const raspuns = await fetch("http://localhost:3000/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await raspuns.json();

      if (!raspuns.ok) {
        afiseazaMesaj(data.message || "Eroare necunoscută", "eroare");
        return;
      }

      afiseazaMesaj("Cod trimis pe email!", "succes");
      setCodTrimis(true);
    } catch (err) {
      afiseazaMesaj("Eroare la rețea", "eroare");
      console.error(err);
    }
  };

  const confirmaCont = async () => {
    if (!form.cod.trim()) {
      setErrors((prev) => ({
        ...prev,
        cod: "Codul de confirmare este obligatoriu",
      }));
      return;
    }

    try {
      const raspuns = await fetch("http://localhost:3000/verifica-cod", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.email, cod: form.cod }),
      });

      const data = await raspuns.json();

      if (!raspuns.ok) {
        afiseazaMesaj("Cod invalid!", "eroare");
        return;
      }

      afiseazaMesaj("Cont creat cu succes!", "succes");
      setTimeout(() => navigate("/login", { state: { succes: true } }), 3000);
    } catch (err) {
      afiseazaMesaj("Eroare la verificare", "eroare");
    }
  };

  return (
    <div className="signup-container">
      <h2>Creare cont</h2>
      <div className="signup-form">
        <div className="form-section personal-info">
          <h3>Informații personale</h3>
          <div className="form-row">
            <div className="input-group">
              <input
                name="nume"
                placeholder="Nume"
                value={form.nume}
                onChange={handleChange}
                className={errors.nume ? "error" : ""}
              />
              {errors.nume && (
                <span className="field-error">{errors.nume}</span>
              )}
            </div>

            <div className="input-group">
              <input
                name="prenume"
                placeholder="Prenume"
                value={form.prenume}
                onChange={handleChange}
                className={errors.prenume ? "error" : ""}
              />
              {errors.prenume && (
                <span className="field-error">{errors.prenume}</span>
              )}
            </div>
          </div>

          <div className="input-group">
            <input
              name="email"
              placeholder="Email"
              value={form.email}
              onChange={handleChange}
              className={errors.email ? "error" : ""}
            />
            {errors.email && (
              <span className="field-error">{errors.email}</span>
            )}
          </div>

          <div className="form-row">
            <div className="input-group">
              <input
                name="parola"
                type="password"
                placeholder="Parolă"
                value={form.parola}
                onChange={handleChange}
                className={errors.parola ? "error" : ""}
              />
              {errors.parola && (
                <span className="field-error">{errors.parola}</span>
              )}
            </div>

            <div className="input-group">
              <input
                name="confirmaParola"
                type="password"
                placeholder="Confirmă parola"
                value={form.confirmaParola}
                onChange={handleChange}
                className={errors.confirmaParola ? "error" : ""}
              />
              {errors.confirmaParola && (
                <span className="field-error">{errors.confirmaParola}</span>
              )}
            </div>
          </div>
        </div>

        <div className="form-section business-info">
          <h3>Informații business</h3>

          <div className="person-type-selector">
            <div className="person-type-option">
              <input
                type="radio"
                id="firma"
                name="tip"
                value="firma"
                checked={form.tip === "firma"}
                onChange={handleChange}
              />
              <label htmlFor="firma">Persoană juridică</label>
            </div>
            <div className="person-type-option">
              <input
                type="radio"
                id="pfa"
                name="tip"
                value="pfa"
                checked={form.tip === "pfa"}
                onChange={handleChange}
              />
              <label htmlFor="pfa">Persoană fizică autorizată</label>
            </div>
          </div>

          {(form.tip === "firma" || form.tip === "pfa") && (
            <div className="form-row">
              <div className="input-group">
                <input
                  name="nume_firma"
                  placeholder="Nume firmă / PFA"
                  value={form.nume_firma}
                  onChange={handleChange}
                  className={errors.nume_firma ? "error" : ""}
                />
                {errors.nume_firma && (
                  <span className="field-error">{errors.nume_firma}</span>
                )}
              </div>
              <div className="input-group">
                <input
                  name="cui"
                  placeholder="CUI / CIF"
                  value={form.cui}
                  onChange={handleChange}
                  className={errors.cui ? "error" : ""}
                />
                {errors.cui && (
                  <span className="field-error">{errors.cui}</span>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="form-actions">
          <button onClick={trimiteCod} className="primary-btn">
            Trimite cod de confirmare
          </button>

          {codTrimis && (
            <div className="verification-section">
              <div className="input-group">
                <input
                  name="cod"
                  placeholder="Cod primit pe email"
                  value={form.cod}
                  onChange={handleChange}
                  className={errors.cod ? "error" : ""}
                />
                {errors.cod && (
                  <span className="field-error">{errors.cod}</span>
                )}
              </div>
              <button onClick={confirmaCont} className="secondary-btn">
                Confirmă cont
              </button>
            </div>
          )}
        </div>
      </div>

      {mesaj.text && (
        <div className={`floating-message ${mesaj.tip}`}>{mesaj.text}</div>
      )}
    </div>
  );
}

export default SignUp;
