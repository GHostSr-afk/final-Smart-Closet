import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type errorSchemas } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";

type Cloth = z.infer<typeof api.clothes.list.responses[200]>[number];
type CreateClothInput = z.infer<typeof api.clothes.create.input>;

export function useClothes(category?: string) {
  return useQuery({
    queryKey: [api.clothes.list.path, category],
    queryFn: async () => {
      // Construct URL with optional query param
      const url = new URL(api.clothes.list.path, window.location.origin);
      if (category && category !== "All") {
        url.searchParams.append("category", category);
      }
      
      const res = await fetch(url.toString(), { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch clothes");
      
      const data = await res.json();
      return api.clothes.list.responses[200].parse(data);
    },
  });
}

export function useCreateCloth() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: CreateClothInput) => {
      const res = await fetch(api.clothes.create.path, {
        method: api.clothes.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });

      if (!res.ok) {
        if (res.status === 400) {
          const error = await res.json();
          throw new Error(error.message || "Validation failed");
        }
        throw new Error("Failed to upload item");
      }

      return api.clothes.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.clothes.list.path] });
      toast({
        title: "Item Added",
        description: "Your wardrobe is growing beautifully.",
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

export function useDeleteCloth() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.clothes.delete.path, { id });
      const res = await fetch(url, { 
        method: api.clothes.delete.method,
        credentials: "include" 
      });

      if (!res.ok) throw new Error("Failed to delete item");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.clothes.list.path] });
      toast({
        title: "Item Removed",
        description: "Wardrobe updated.",
      });
    },
  });
}
