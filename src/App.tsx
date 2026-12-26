import React, { useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";

// Páginas
import Home from "./pages/Home";
import Sorteos from "./pages/Sorteos";
import RuletaNavidena from "./pages/RuletaNavidena";

// Componentes
import Header from "./components/Header";
import Footer from "./components/Footer";
import PromoBarNavidena from "./components/PromoBarNavidena";

const App: React.FC = () => {
  // Estado para la búsqueda global conectada entre Header y Catálogo
  const [searchQuery, setSearchQuery] = useState<string>("");
  // Estado para la categoría seleccionada desde el desplegable del Header
  const [headerCategory, setHeaderCategory] = useState<string>("");

  return (
    <>
      <div className="sticky top-0 z-50 w-full">
        <Header onSearchSubmit={(query) => setSearchQuery(query)} onCategorySelect={(categoryId) => setHeaderCategory(categoryId)} />
        <PromoBarNavidena to="/ruleta-navidena" />
      </div>
      <Routes>
        <Route path="/" element={<Home searchQuery={searchQuery} onClearSearch={() => setSearchQuery("")} selectedCategory={headerCategory} onCategoryChange={setHeaderCategory} />} />
        <Route path="/sorteos" element={<Sorteos />} />
        <Route path="/ruleta-navidena" element={<RuletaNavidena />} />
        <Route path="/*" element={<Navigate to="/" />} />
      </Routes>
      <Footer />
    </>
  );
};

export default App;
