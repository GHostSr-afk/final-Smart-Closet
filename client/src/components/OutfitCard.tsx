import { type Cloth } from "@shared/schema";
import { motion } from "framer-motion";
import { Save, RefreshCw } from "lucide-react";

interface OutfitSuggestion {
  top?: Cloth;
  bottom?: Cloth;
  fullBody?: Cloth;
  shoes?: Cloth;
}

interface OutfitCardProps {
  suggestion: OutfitSuggestion;
  onSave: () => void;
  onRefresh: () => void;
  isSaving: boolean;
  isRefreshing: boolean;
}

export function OutfitCard({ suggestion, onSave, onRefresh, isSaving, isRefreshing }: OutfitCardProps) {
  const items = [
    suggestion.fullBody || suggestion.top,
    !suggestion.fullBody && suggestion.bottom,
    suggestion.shoes
  ].filter(Boolean) as Cloth[];

  if (items.length === 0) return null;

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-white rounded-3xl p-6 md:p-8 luxury-shadow border border-border/50 max-w-2xl mx-auto"
    >
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
        {items.map((item, i) => (
          <div key={item.id} className={`relative rounded-2xl overflow-hidden aspect-[3/4] ${items.length === 2 && i === 0 ? 'col-span-2 md:col-span-1' : ''}`}>
            <img 
              src={item.imageUrl} 
              alt={item.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-2 left-2 right-2 px-3 py-2 bg-white/90 backdrop-blur rounded-xl">
              <p className="text-xs font-semibold truncate">{item.name}</p>
              <p className="text-[10px] text-muted-foreground uppercase">{item.category}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="flex gap-4 justify-center">
        <button
          onClick={onRefresh}
          disabled={isRefreshing}
          className="flex items-center gap-2 px-6 py-3 rounded-xl border border-border font-medium text-muted-foreground hover:bg-secondary hover:text-foreground transition-all active:scale-95 disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          Roll Again
        </button>
        <button
          onClick={onSave}
          disabled={isSaving}
          className="flex items-center gap-2 px-8 py-3 rounded-xl bg-primary text-primary-foreground font-semibold shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 active:translate-y-0 transition-all disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {isSaving ? "Saving..." : "Save Outfit"}
        </button>
      </div>
    </motion.div>
  );
}
