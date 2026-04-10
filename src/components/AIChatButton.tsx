import { useState } from "react";
import { MessageSquare, X, Bot } from "lucide-react";
import { Button } from "./ui/button";

export function AIChatButton() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {isOpen && (
        <div className="fixed bottom-24 right-6 w-80 bg-card border shadow-xl rounded-2xl overflow-hidden z-50 animate-in slide-in-from-bottom-4 fade-in duration-300">
          <div className="bg-primary p-4 flex items-center justify-between text-primary-foreground shadow-sm">
            <div className="flex items-center gap-2">
              <Bot className="h-5 w-5" />
              <span className="font-semibold text-sm">Assistante ESPA-IA</span>
            </div>
            <button onClick={() => setIsOpen(false)} className="hover:bg-primary-foreground/20 rounded-full p-1 transition-colors">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="p-4 h-64 flex flex-col items-center justify-center text-center space-y-4 bg-muted/10 relative">
            <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent pointer-events-none" />
            <Bot className="h-12 w-12 text-primary/40 animate-pulse" />
            <div className="space-y-2 relative z-10">
              <p className="font-medium text-foreground">Bientôt disponible !</p>
              <p className="text-sm text-muted-foreground px-2">
                Nous sommes en train de former l'IA pour vous aider dans vos requêtes académiques.
              </p>
            </div>
          </div>
          <div className="p-3 border-t bg-background">
            <input 
              type="text" 
              placeholder="Posez-moi une question..." 
              className="w-full text-sm border-0 rounded-full px-4 py-2.5 bg-muted/40 focus:outline-none cursor-not-allowed opacity-60"
              disabled
            />
          </div>
        </div>
      )}
      <Button
        onClick={() => setIsOpen(!isOpen)}
        size="icon"
        className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-2xl hover:shadow-primary/20 hover:-translate-y-1 transition-all z-50 bg-primary hover:bg-primary/90 group"
      >
        <MessageSquare className="h-6 w-6 group-hover:scale-110 transition-transform" />
      </Button>
    </>
  );
}
