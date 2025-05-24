import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Login.css";
import { useLocation } from "react-router-dom";

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [parola, setParola] = useState("");
  const [eroare, setEroare] = useState("");
  const location = useLocation();
  const [succes, setSucces] = useState(location.state?.succes || false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const raspuns = await fetch("http://localhost:3000/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, parola }),
      });

      const data = await raspuns.json();

      if (!raspuns.ok) {
        setEroare(data.message || "Eroare necunoscută");
        return;
      }

      localStorage.setItem("token", data.token);
      navigate("/pagina-principala"); // Redirectează după login (poți schimba ruta)
    } catch (err) {
      setEroare("Eroare de rețea");
      console.error(err);
    }
  };

  useEffect(() => {
    if (succes) {
      const timer = setTimeout(() => setSucces(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [succes]);

  return (
    <div className="login-container">
      <h2>Autentificare</h2>
      <form onSubmit={handleSubmit} className="login-form">
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Parolă"
          value={parola}
          onChange={(e) => setParola(e.target.value)}
          required
        />
        <button type="submit">Login</button>
        {eroare && <p className="eroare">{eroare}</p>}
      </form>
      {succes && <p className="succes">Cont creat cu succes!</p>}

      <div className="signup-link">
        <p>Utilizator nou?</p>
        <button onClick={() => navigate("/signup")}>Creează cont</button>
      </div>
    </div>
  );
}

export default Login;
