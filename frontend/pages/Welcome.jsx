import { useNavigate } from "react-router-dom";
import "../styles/Welcome.css";

function Welcome() {
  const navigate = useNavigate();

  const handleLoginClick = () => {
    navigate("/login");
  };

  return (
    <div className="welcome-container">
      <h1>👋 Bine ai venit în Invoice Manager!</h1>
      <p>Gestionarea facturilor tale începe aici.</p>

      <div className="welcome-button-wrapper">
        <button className="welcome-button" onClick={handleLoginClick}>
          Login
        </button>
      </div>
    </div>
  );
}

export default Welcome;
