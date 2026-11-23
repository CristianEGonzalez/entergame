import React from "react";
import Hero from "../components/Hero";
import Canje from "../components/Canje";
import Comprar from "../components/Comprar";
import Vender from "../components/Vender";
import Catalogo from "../components/Catalogo";
import Faq from "../components/Faq";

interface HomeProps {
  searchQuery: string;
  onClearSearch: () => void;
  selectedCategory?: string;
  onCategoryChange?: (category: string) => void;
}

const Home: React.FC<HomeProps> = ({
  searchQuery,
  onClearSearch,
  selectedCategory,
  onCategoryChange,
}) => {
  return (
    <main>
      <Hero />

      <Catalogo
        searchQuery={searchQuery}
        onClearSearch={onClearSearch}
        selectedCategory={selectedCategory}
        onCategoryChange={onCategoryChange}
      />

      <Comprar />
      <Vender />
      <Canje />
      <Faq />
    </main>
  );
};

export default Home;