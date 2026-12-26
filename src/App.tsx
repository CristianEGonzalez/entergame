import React, { useState } from 'react';
import { Navigate, Route, Routes } from "react-router-dom";

// Páginas
import Home from './pages/Home';
import Sorteos from './pages/Sorteos';

// Componentes
import Header from './components/Header';
import Footer from './components/Footer';

const App: React.FC = () => {
  // Estado para la búsqueda global conectada entre Header y Catálogo
  const [searchQuery, setSearchQuery] = useState<string>("");
  // Estado para la categoría seleccionada desde el desplegable del Header
  const [headerCategory, setHeaderCategory] = useState<string>("");

  return (
    <>
      <Header
        onSearchSubmit={(query) => setSearchQuery(query)}
        onCategorySelect={(categoryId) => setHeaderCategory(categoryId)}
      />
      <Routes>
        <Route
          path="/"
          element={
            <Home
              searchQuery={searchQuery}
              onClearSearch={() => setSearchQuery("")}
              selectedCategory={headerCategory}
              onCategoryChange={setHeaderCategory}
            />
          }
        />
        <Route path="/sorteos" element={<Sorteos />} />
        <Route path="/*" element={<Navigate to="/" />} />
      </Routes>
      <Footer />
    </>
  );
};

export default App;