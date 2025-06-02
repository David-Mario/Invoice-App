import Welcome from "../pages/Welcome";
import Login from "../pages/Login";
import SignUp from "../pages/SignUp";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import PaginaPrincipala from "../pages/PaginaPrincipala";
import AdaugaFactura from "../pages/AdaugaFactura";
import ProfilulMeu from "../pages/ProfilulMeu";

const AppRoutes = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Welcome />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/pagina-principala" element={<PaginaPrincipala />} />
        <Route path="/adauga-factura/:cui" element={<AdaugaFactura />} />
        <Route path="/profil" element={<ProfilulMeu />} />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRoutes;
