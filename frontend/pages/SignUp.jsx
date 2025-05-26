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

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const afiseazaMesaj = (text, tip) => {
    setMesaj({ text, tip });
    setTimeout(() => setMesaj({ text: "", tip: "" }), 3000);
  };

  const trimiteCod = async () => {
    if (form.parola !== form.confirmaParola) {
      afiseazaMesaj("Parolele nu se potrivesc!", "eroare");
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
        <input
          name="nume"
          placeholder="Nume"
          value={form.nume}
          onChange={handleChange}
        />
        <input
          name="prenume"
          placeholder="Prenume"
          value={form.prenume}
          onChange={handleChange}
        />
        <input
          name="email"
          placeholder="Email"
          value={form.email}
          onChange={handleChange}
        />
        <input
          name="parola"
          type="password"
          placeholder="Parolă"
          value={form.parola}
          onChange={handleChange}
        />
        <input
          name="confirmaParola"
          type="password"
          placeholder="Confirmă parola"
          value={form.confirmaParola}
          onChange={handleChange}
        />
        <select name="tip" value={form.tip} onChange={handleChange}>
          <option value="firma">Persoană juridică</option>
          <option value="pfa">Persoană fizică autorizată</option>
        </select>

        {(form.tip === "firma" || form.tip === "pfa") && (
          <>
            <input
              name="nume_firma"
              placeholder="Nume firmă / PFA"
              value={form.nume_firma}
              onChange={handleChange}
            />
            <input
              name="cui"
              placeholder="CUI / CIF"
              value={form.cui}
              onChange={handleChange}
            />
          </>
        )}

        <button onClick={trimiteCod}>Trimite cod de confirmare</button>

        {codTrimis && (
          <>
            <input
              name="cod"
              placeholder="Cod primit pe email"
              value={form.cod}
              onChange={handleChange}
            />
            <button onClick={confirmaCont}>Confirmă cont</button>
          </>
        )}
      </div>

      {mesaj.text && (
        <div className={`floating-message ${mesaj.tip}`}>{mesaj.text}</div>
      )}
    </div>
  );
}

export default SignUp;
