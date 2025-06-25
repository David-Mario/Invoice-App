import { useParams, useNavigate } from "react-router-dom";
import "../styles/Previzualizare.css";

function Previzualizare() {
  const { id } = useParams();

  return (
    <iframe
      src={`http://localhost:3000/generare-pdf/${id}`}
      title="Factura PDF"
      style={{
        width: "100vw",
        height: "100vh",
        border: "none",
      }}
    />
  );
}

export default Previzualizare;
