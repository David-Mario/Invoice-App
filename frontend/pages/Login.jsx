import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Login.css";
import { useLocation } from "react-router-dom";

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [parola, setParola] = useState("");
  const [eroare, setEroare] = useState("");
  const [validationErrors, setValidationErrors] = useState({});
  const location = useLocation();
  const [succes, setSucces] = useState(location.state?.succes || false);

  const validateForm = () => {
    const errors = {};
    
    if (!email.trim()) {
      errors.email = "Adresa de email este obligatorie";
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      errors.email = "Adresa de email nu este validă";
    }
    
    if (!parola.trim()) {
      errors.parola = "Parola este obligatorie";
    } else if (parola.length < 6) {
      errors.parola = "Parola trebuie să aibă cel puțin 6 caractere";
    }
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setEroare("");
    setValidationErrors({});

    if (!validateForm()) {
      return;
    }

    try {
      const raspuns = await fetch("http://localhost:3000/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, parola }),
      });

      const data = await raspuns.json();

      if (!raspuns.ok) {
        setEroare(data.message || "Eroare de autentificare");
        return;
      }

      localStorage.setItem("token", data.token);
      navigate("/pagina-principala");
    } catch (err) {
      setEroare("Eroare de rețea. Verifică conexiunea la internet.");
      console.error(err);
    }
  };

  const handleInputChange = (field, value) => {
    if (field === 'email') {
      setEmail(value);
    } else if (field === 'parola') {
      setParola(value);
    }
    
    // Clear validation error when user starts typing
    if (validationErrors[field]) {
      setValidationErrors(prev => ({
        ...prev,
        [field]: ""
      }));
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
      <form onSubmit={handleSubmit} className="login-form" noValidate>
        <div className="input-group">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => handleInputChange('email', e.target.value)}
            className={validationErrors.email ? 'error' : ''}
          />
          {validationErrors.email && (
            <span className="field-error">{validationErrors.email}</span>
          )}
        </div>
        
        <div className="input-group">
          <input
            type="password"
            placeholder="Parolă"
            value={parola}
            onChange={(e) => handleInputChange('parola', e.target.value)}
            className={validationErrors.parola ? 'error' : ''}
          />
          {validationErrors.parola && (
            <span className="field-error">{validationErrors.parola}</span>
          )}
        </div>
        
        <button type="submit">Autentificare</button>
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
