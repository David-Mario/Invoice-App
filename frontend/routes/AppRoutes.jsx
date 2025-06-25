import Welcome from "../pages/Welcome";
import Login from "../pages/Login";
import SignUp from "../pages/SignUp";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import PaginaPrincipala from "../pages/PaginaPrincipala";
import AdaugaFactura from "../pages/AdaugaFactura";
import ProfilulMeu from "../pages/ProfilulMeu";
import EditeazaFactura from "../pages/EditeazaFactura";
import Previzualizare from "../pages/Previzualizare";

const AppRoutes = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Welcome />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/pagina-principala" element={<PaginaPrincipala />} />
        <Route path="/adauga-factura/:cui" element={<AdaugaFactura />} />
        <Route path="/editeaza-factura/:id" element={<EditeazaFactura />} />
        <Route path="/profil" element={<ProfilulMeu />} />
        <Route path="/previzualizare/:id" element={<Previzualizare />} />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRoutes;
