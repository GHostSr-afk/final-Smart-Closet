import { Navigation } from "@/components/Navigation";
import { ClothCard } from "@/components/ClothCard";
import { useClothes } from "@/hooks/use-clothes";
import { useState } from "react";
import { Search, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const CATEGORIES = ["All", "Top", "Bottom", "Full-body", "Shoes", "Outerwear"];

export default function Closet() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const { data: clothes, isLoading } = useClothes(selectedCategory === "All" ? undefined : selectedCategory);

  const filteredClothes = clothes?.filter(cloth => 
    cloth.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0 md:pl-64">
      <Navigation />
      
      <main className="max-w-7xl mx-auto px-4 py-8 md:py-12">
        <header className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h1 className="text-3xl font-display font-bold text-foreground mb-2">My Closet</h1>
              <p className="text-muted-foreground">Manage your collection.</p>
            </div>

            <div className="relative w-full md:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search items..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-border focus:outline-none focus:ring-2 focus:ring-primary/10 focus:border-primary transition-all text-sm"
              />
            </div>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-2 mt-6 no-scrollbar">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`
                  px-5 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-200
                  ${selectedCategory === cat 
                    ? "bg-primary text-primary-foreground shadow-md" 
                    : "bg-white border border-border text-muted-foreground hover:bg-secondary hover:text-foreground"}
                `}
              >
                {cat}
              </button>
            ))}
          </div>
        </header>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
          </div>
        ) : filteredClothes?.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-muted-foreground">No items found in this category.</p>
          </div>
        ) : (
          <motion.div 
            layout
            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6"
          >
            <AnimatePresence>
              {filteredClothes?.map((cloth) => (
                <ClothCard key={cloth.id} cloth={cloth} />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </main>
    </div>
  );
}
