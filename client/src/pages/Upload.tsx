import { Navigation } from "@/components/Navigation";
import { useCreateCloth } from "@/hooks/use-clothes";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertClothSchema } from "@shared/schema";
import { z } from "zod";
import { useState, useRef } from "react";
import { Upload as UploadIcon, X, Loader2, Image as ImageIcon } from "lucide-react";
import { motion } from "framer-motion";
import { useLocation } from "wouter";

// Extend the schema to handle the file input visualization only
const formSchema = insertClothSchema.extend({
  imageUrl: z.string().min(1, "Image is required"),
});

type FormValues = z.infer<typeof formSchema>;

export default function Upload() {
  const [preview, setPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [, setLocation] = useLocation();
  const createCloth = useCreateCloth();
  
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      category: "Top",
      season: "All",
      imageUrl: "",
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        form.setError("imageUrl", { message: "File size must be less than 5MB" });
        return;
      }
      
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setPreview(result);
        form.setValue("imageUrl", result);
      };
      reader.readAsDataURL(file);
    }
  };

  const onSubmit = (data: FormValues) => {
    createCloth.mutate(data, {
      onSuccess: () => {
        setLocation("/closet");
      }
    });
  };

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0 md:pl-64">
      <Navigation />
      
      <main className="max-w-2xl mx-auto px-4 py-8 md:py-12">
        <header className="mb-8">
          <h1 className="text-3xl font-display font-bold text-foreground mb-2">Add New Item</h1>
          <p className="text-muted-foreground">Upload a photo and details.</p>
        </header>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          {/* Image Upload Area */}
          <div className="space-y-2">
            <div 
              onClick={() => fileInputRef.current?.click()}
              className={`
                relative w-full aspect-[3/4] md:aspect-square rounded-2xl border-2 border-dashed 
                flex flex-col items-center justify-center cursor-pointer transition-all overflow-hidden
                ${preview ? 'border-transparent' : 'border-border hover:border-primary/50 hover:bg-secondary/50'}
              `}
            >
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/*"
                className="hidden"
              />
              
              {preview ? (
                <>
                  <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setPreview(null);
                      form.setValue("imageUrl", "");
                    }}
                    className="absolute top-4 right-4 p-2 bg-black/50 text-white rounded-full hover:bg-black/70 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </>
              ) : (
                <div className="text-center p-6">
                  <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mx-auto mb-4 text-muted-foreground">
                    <ImageIcon className="w-8 h-8" />
                  </div>
                  <p className="font-medium text-foreground">Click to upload photo</p>
                  <p className="text-xs text-muted-foreground mt-1">JPG, PNG up to 5MB</p>
                  <p className="text-xs text-destructive mt-2">{form.formState.errors.imageUrl?.message}</p>
                </div>
              )}
            </div>
          </div>

          {/* Form Fields */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6 bg-white p-6 md:p-8 rounded-3xl border border-border/50 shadow-sm"
          >
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Item Name</label>
              <input
                {...form.register("name")}
                placeholder="e.g. Beige Linen Shirt"
                className="w-full px-4 py-3 rounded-xl bg-background border border-border focus:outline-none focus:ring-2 focus:ring-primary/10 focus:border-primary transition-all"
              />
              {form.formState.errors.name && (
                <p className="text-xs text-destructive">{form.formState.errors.name.message}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Category</label>
                <select
                  {...form.register("category")}
                  className="w-full px-4 py-3 rounded-xl bg-background border border-border focus:outline-none focus:ring-2 focus:ring-primary/10 focus:border-primary transition-all appearance-none"
                >
                  <option value="Top">Top</option>
                  <option value="Bottom">Bottom</option>
                  <option value="Full-body">Full-body</option>
                  <option value="Shoes">Shoes</option>
                  <option value="Outerwear">Outerwear</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Season</label>
                <select
                  {...form.register("season")}
                  className="w-full px-4 py-3 rounded-xl bg-background border border-border focus:outline-none focus:ring-2 focus:ring-primary/10 focus:border-primary transition-all appearance-none"
                >
                  <option value="All">All Seasons</option>
                  <option value="Summer">Summer</option>
                  <option value="Winter">Winter</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={createCloth.isPending}
              className="w-full py-4 rounded-xl bg-primary text-primary-foreground font-semibold shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 active:translate-y-0 transition-all flex items-center justify-center gap-2 disabled:opacity-70"
            >
              {createCloth.isPending ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Adding Item...
                </>
              ) : (
                <>
                  <UploadIcon className="w-5 h-5" />
                  Add to Closet
                </>
              )}
            </button>
          </motion.div>
        </form>
      </main>
    </div>
  );
}
