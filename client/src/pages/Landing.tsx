import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

export default function Landing() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-[#FDFBF7] flex flex-col relative overflow-hidden">
      {/* Decorative Circles */}
      <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] rounded-full bg-[#F5E6D3]/30 blur-3xl pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] rounded-full bg-[#E8E8E8]/40 blur-3xl pointer-events-none" />

      <nav className="p-6 md:p-8 flex justify-between items-center z-10">
        <span className="text-xl font-display font-bold tracking-tight text-primary">SmartCloset</span>
        <button 
          onClick={handleLogin}
          className="px-6 py-2.5 rounded-full border border-primary/20 hover:bg-primary/5 transition-colors text-sm font-medium"
        >
          Sign In
        </button>
      </nav>

      <main className="flex-1 flex flex-col items-center justify-center px-4 text-center z-10 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <span className="inline-block py-1 px-4 rounded-full bg-white border border-border text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-8 shadow-sm">
            Curate your style
          </span>
          <h1 className="text-5xl md:text-7xl font-display font-medium text-foreground mb-6 leading-[1.1]">
            Effortless elegance,<br />
            <span className="italic text-muted-foreground">every single day.</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-xl mx-auto leading-relaxed">
            Digitize your wardrobe, organize with ease, and let AI discover your perfect outfit for any season.
          </p>

          <button
            onClick={handleLogin}
            className="group px-8 py-4 rounded-full bg-primary text-primary-foreground text-lg font-medium shadow-xl shadow-primary/20 hover:shadow-2xl hover:shadow-primary/30 hover:-translate-y-1 transition-all duration-300 flex items-center gap-2 mx-auto"
          >
            Get Started
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
        </motion.div>

        <div className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-4 w-full max-w-3xl opacity-80">
          {/* Aesthetic placeholder cards */}
          {[1, 2, 3, 4].map((i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + (i * 0.1), duration: 0.8 }}
              className={`
                aspect-[3/4] rounded-2xl bg-white shadow-lg p-2 
                ${i % 2 === 0 ? 'mt-8' : ''}
              `}
            >
              <div className="w-full h-full rounded-xl bg-secondary/50" />
            </motion.div>
          ))}
        </div>
      </main>
    </div>
  );
}
