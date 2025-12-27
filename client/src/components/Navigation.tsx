import { Link, useLocation } from "wouter";
import { Home, Shirt, PlusCircle, LogOut } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";

export function Navigation() {
  const [location] = useLocation();
  const { logout } = useAuth();

  const navItems = [
    { href: "/", icon: Home, label: "Planner" },
    { href: "/closet", icon: Shirt, label: "Closet" },
    { href: "/upload", icon: PlusCircle, label: "Upload" },
  ];

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 fixed inset-y-0 left-0 border-r bg-white/50 backdrop-blur-sm z-50">
        <div className="p-8">
          <h1 className="text-2xl font-bold font-display tracking-tight text-primary">
            SmartCloset
          </h1>
          <p className="text-xs text-muted-foreground mt-1 uppercase tracking-widest">
            Quiet Luxury
          </p>
        </div>

        <nav className="flex-1 px-4 space-y-2">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href}>
              <div
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 cursor-pointer group",
                  location === item.href
                    ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                )}
              >
                <item.icon className="w-5 h-5" />
                <span className="font-medium text-sm">{item.label}</span>
              </div>
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t">
          <button
            onClick={() => logout()}
            className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/5 transition-colors text-left"
          >
            <LogOut className="w-5 h-5" />
            <span className="font-medium text-sm">Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-lg border-t z-50 pb-safe">
        <div className="flex justify-around items-center p-2">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href}>
              <div
                className={cn(
                  "flex flex-col items-center gap-1 p-3 rounded-xl transition-colors cursor-pointer",
                  location === item.href
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <item.icon className={cn("w-6 h-6", location === item.href && "fill-current")} />
                <span className="text-[10px] font-medium">{item.label}</span>
              </div>
            </Link>
          ))}
          <button
            onClick={() => logout()}
            className="flex flex-col items-center gap-1 p-3 text-muted-foreground hover:text-destructive transition-colors"
          >
            <LogOut className="w-6 h-6" />
            <span className="text-[10px] font-medium">Out</span>
          </button>
        </div>
      </nav>
    </>
  );
}
