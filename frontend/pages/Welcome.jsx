import { Link } from "react-router-dom";

function Welcome() {
  return (
    <div style={{ textAlign: "center", padding: "3rem" }}>
      <h1>👋 Bine ai venit în Invoice Manager!</h1>
      <p>Gestionarea facturilor tale începe aici.</p>

      <div style={{ marginTop: "2rem" }}>
        <Link to="/login">
          <button
            style={{
              padding: "0.8rem 1.5rem",
              fontSize: "1rem",
              borderRadius: "8px",
              border: "none",
              backgroundColor: "#646cff",
              color: "white",
              cursor: "pointer",
            }}
          >
            Login
          </button>
        </Link>
      </div>
    </div>
  );
}

export default Welcome;
