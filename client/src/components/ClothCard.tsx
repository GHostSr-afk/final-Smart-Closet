import { type Cloth } from "@shared/schema";
import { motion } from "framer-motion";
import { formatDistanceToNow } from "date-fns";
import { Trash2 } from "lucide-react";
import { useDeleteCloth } from "@/hooks/use-clothes";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface ClothCardProps {
  cloth: Cloth;
}

export function ClothCard({ cloth }: ClothCardProps) {
  const deleteCloth = useDeleteCloth();

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="group relative bg-white rounded-2xl overflow-hidden luxury-shadow luxury-card-hover border border-border/50 aspect-[3/4]"
    >
      <img
        src={cloth.imageUrl}
        alt={cloth.name}
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />
      
      <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <button className="p-2 bg-white/90 rounded-full text-destructive hover:bg-destructive hover:text-white transition-colors shadow-sm">
              <Trash2 className="w-4 h-4" />
            </button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Remove Item?</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to remove this item from your closet? This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={() => deleteCloth.mutate(cloth.id)}>
                Remove
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>

      <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs font-medium uppercase tracking-wider bg-white/20 backdrop-blur-md px-2 py-0.5 rounded-full">
            {cloth.category}
          </span>
          {cloth.lastWorn && (
            <span className="text-[10px] text-white/80">
              Worn {formatDistanceToNow(new Date(cloth.lastWorn))} ago
            </span>
          )}
        </div>
        <h3 className="font-display font-medium text-lg leading-tight truncate">
          {cloth.name}
        </h3>
      </div>
    </motion.div>
  );
}
