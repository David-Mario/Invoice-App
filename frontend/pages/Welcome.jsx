import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import "../styles/Welcome.css";

function Welcome() {
  const navigate = useNavigate();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Trigger animations immediately and also after a short delay for reliability
    setIsVisible(true);
    
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, 50);
    
    return () => clearTimeout(timer);
  }, []);

  const handleLoginClick = () => {
    navigate("/login");
  };

  const handleSignUpClick = () => {
    navigate("/signup");
  };

  return (
    <div className="welcome-container">
      {/* Hero Section */}
      <div className={`hero-section ${isVisible ? 'fade-in' : ''}`}>
        <div className="hero-content">
          <h1 className="hero-title">
            <span className="title-line">Gestionarea facturilor</span>
            <span className="title-line highlight">simplificată</span>
          </h1>
          <p className="hero-subtitle">
            Automatizează-ți procesele de facturare, urmărește plățile și gestionează-ți 
            afacerea cu eficiență maximă
          </p>
          
          <div className="hero-actions">
            <button className="cta-button primary" onClick={handleSignUpClick}>
              Începe gratuit
            </button>
            <button className="cta-button secondary" onClick={handleLoginClick}>
              Autentificare
            </button>
          </div>
        </div>
        
        <div className="hero-visual">
          <div className="invoice-card">
            <div className="card-header">
              <div className="company-info">
                <div className="company-logo"></div>
                <div className="company-details">
                  <h4>Tech Solutions SRL</h4>
                  <p>Servicii IT & Consultanță</p>
                </div>
              </div>
              <div className="invoice-number">
                <span>FACTURA</span>
                <strong>#2024-001</strong>
              </div>
            </div>
            <div className="card-body">
              <div className="invoice-item">
                <span>Dezvoltare aplicație web</span>
                <span className="amount">2,500 RON</span>
              </div>
              <div className="invoice-item">
                <span>Consultanță tehnică</span>
                <span className="amount">800 RON</span>
              </div>
              <div className="invoice-total">
                <span>Total</span>
                <span className="total-amount">3,300 RON</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className={`features-section ${isVisible ? 'slide-up' : ''}`}>
        <h2 className="section-title">De ce să alegi Invoice Manager?</h2>
        
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">📊</div>
            <h3>Dashboard intuitiv</h3>
            <p>Vizualizează-ți toate facturile și plățile într-un dashboard modern și ușor de folosit</p>
          </div>
          
          <div className="feature-card">
            <div className="feature-icon">⚡</div>
            <h3>Facturare rapidă</h3>
            <p>Creează facturi profesionale în câteva secunde cu template-uri personalizabile</p>
          </div>
          
          <div className="feature-card">
            <div className="feature-icon">📱</div>
            <h3>Acces oricând</h3>
            <p>Accesează-ți facturile de pe orice dispozitiv, oricând ai nevoie</p>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className={`stats-section ${isVisible ? 'fade-in-delayed' : ''}`}>
        <div className="stats-grid">
          <div className="stat-item">
            <div className="stat-number">10,000+</div>
            <div className="stat-label">Facturi generate</div>
          </div>
          <div className="stat-item">
            <div className="stat-number">500+</div>
            <div className="stat-label">Clienți mulțumiți</div>
          </div>
          <div className="stat-item">
            <div className="stat-number">99.9%</div>
            <div className="stat-label">Uptime garantat</div>
          </div>
        </div>
      </div>

      {/* Final CTA */}
      <div className={`final-cta ${isVisible ? 'slide-up-delayed' : ''}`}>
        <h2>Gata să începi?</h2>
        <p>Alătură-te celor care au simplificat deja gestionarea facturilor</p>
        <button className="cta-button primary large" onClick={handleSignUpClick}>
          Creează cont gratuit
        </button>
      </div>
    </div>
  );
}

export default Welcome;
