import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";

type Outfit = z.infer<typeof api.outfits.list.responses[200]>[number];
type SuggestionResponse = z.infer<typeof api.outfits.suggest.responses[200]>;
type CreateOutfitInput = z.infer<typeof api.outfits.create.input>;

export function useOutfits() {
  return useQuery({
    queryKey: [api.outfits.list.path],
    queryFn: async () => {
      const res = await fetch(api.outfits.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch outfits");
      return api.outfits.list.responses[200].parse(await res.json());
    },
  });
}

export function useSuggestOutfit() {
  return useQuery({
    queryKey: [api.outfits.suggest.path],
    queryFn: async () => {
      const res = await fetch(api.outfits.suggest.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to suggest outfit");
      return api.outfits.suggest.responses[200].parse(await res.json());
    },
    enabled: false, // Don't fetch automatically on mount, wait for user action or manual refetch
  });
}

export function useCreateOutfit() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: CreateOutfitInput) => {
      const res = await fetch(api.outfits.create.path, {
        method: api.outfits.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });

      if (!res.ok) {
        throw new Error("Failed to save outfit");
      }

      return api.outfits.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.outfits.list.path] });
      toast({
        title: "Outfit Saved",
        description: "A perfect combination saved for later.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}
