import { useAuth } from "@/hooks/use-auth";
import { useSuggestOutfit, useCreateOutfit } from "@/hooks/use-outfits";
import { Navigation } from "@/components/Navigation";
import { OutfitCard } from "@/components/OutfitCard";
import { Sparkles, Loader2 } from "lucide-react";
import { useState } from "react";

export default function Home() {
  const { user } = useAuth();
  const { data: suggestion, refetch, isRefetching } = useSuggestOutfit();
  const createOutfit = useCreateOutfit();
  const [hasSuggested, setHasSuggested] = useState(false);

  const handleSuggest = async () => {
    await refetch();
    setHasSuggested(true);
  };

  const handleSave = () => {
    if (!suggestion) return;
    
    const clothIds = [
      suggestion.top?.id,
      suggestion.bottom?.id,
      suggestion.fullBody?.id,
      suggestion.shoes?.id
    ].filter(Boolean) as number[];

    createOutfit.mutate({ 
      clothIds, 
      name: `Outfit for ${new Date().toLocaleDateString()}` 
    });
  };

  const currentHour = new Date().getHours();
  const greeting = currentHour < 12 ? "Good morning" : currentHour < 18 ? "Good afternoon" : "Good evening";

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0 md:pl-64">
      <Navigation />
      
      <main className="max-w-5xl mx-auto px-4 py-8 md:py-12">
        <header className="mb-12">
          <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-2">
            {greeting}, {user?.firstName || "Friend"}.
          </h1>
          <p className="text-muted-foreground text-lg">
            Ready to dress your best today?
          </p>
        </header>

        {!hasSuggested ? (
          <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-dashed border-border text-center p-8">
            <div className="w-16 h-16 rounded-full bg-accent/20 flex items-center justify-center mb-6 text-accent-foreground">
              <Sparkles className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-display font-semibold mb-3">
              Need inspiration?
            </h2>
            <p className="text-muted-foreground max-w-md mb-8">
              Let our AI stylist curate a perfect combination from your existing wardrobe based on the season.
            </p>
            <button
              onClick={handleSuggest}
              disabled={isRefetching}
              className="px-8 py-4 rounded-xl bg-primary text-primary-foreground font-semibold shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 active:translate-y-0 transition-all flex items-center gap-3 disabled:opacity-70"
            >
              {isRefetching ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Sparkles className="w-5 h-5" />
              )}
              Suggest an Outfit
            </button>
          </div>
        ) : (
          <div className="animate-in fade-in slide-in-from-bottom-8 duration-700">
            {suggestion ? (
              <OutfitCard
                suggestion={suggestion}
                onRefresh={handleSuggest}
                onSave={handleSave}
                isRefreshing={isRefetching}
                isSaving={createOutfit.isPending}
              />
            ) : (
              <div className="text-center py-20 text-muted-foreground">
                <p>We couldn't find a complete outfit match. Try adding more items to your closet!</p>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
