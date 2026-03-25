import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PlanetSign } from '@/hooks/use-birthchart';
import { Sun, Moon, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

interface SignCardProps {
  title: string;
  type: 'Sun' | 'Moon' | 'Rising';
  data: PlanetSign;
  delay?: number;
}

const getElementColor = (element: string) => {
  switch (element) {
    case 'Fire': return 'bg-orange-100 text-orange-800 border-orange-200';
    case 'Water': return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'Earth': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    case 'Air': return 'bg-sky-100 text-sky-800 border-sky-200';
    default: return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

const getIcon = (type: string) => {
  switch (type) {
    case 'Sun': return <Sun className="w-8 h-8 text-amber-500" strokeWidth={1.5} />;
    case 'Moon': return <Moon className="w-8 h-8 text-slate-400" strokeWidth={1.5} />;
    case 'Rising': return <Sparkles className="w-8 h-8 text-indigo-400" strokeWidth={1.5} />;
    default: return null;
  }
};

export function SignCard({ title, type, data, delay = 0 }: SignCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay, ease: "easeOut" }}
      className="h-full"
    >
      <Card className="h-full border-border/50 shadow-sm hover:shadow-md transition-shadow duration-300 bg-white/80 backdrop-blur-sm relative overflow-hidden group">
        {/* Subtle decorative background gradient */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-primary/10 transition-colors duration-500" />
        
        <CardContent className="p-6 h-full flex flex-col relative z-10">
          <div className="flex justify-between items-start mb-6">
            <div>
              <p className="text-sm font-medium tracking-widest text-muted-foreground uppercase mb-1">{title}</p>
              <div className="flex items-baseline gap-2">
                <h3 className="text-3xl font-serif font-medium text-foreground">{data.sign}</h3>
                <span className="text-2xl text-primary/60 font-serif">{data.symbol}</span>
              </div>
              <p className="text-sm text-muted-foreground mt-1">{data.degree.toFixed(1)}°</p>
            </div>
            <div className="p-2 rounded-2xl bg-secondary/50">
              {getIcon(type)}
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mb-6">
            <Badge variant="outline" className={`px-3 py-1 font-medium ${getElementColor(data.element)}`}>
              {data.element}
            </Badge>
            <Badge variant="secondary" className="px-3 py-1 bg-secondary text-secondary-foreground font-medium border-transparent">
              {data.modality}
            </Badge>
          </div>

          <div className="mt-auto">
            <p className="text-muted-foreground leading-relaxed text-sm">
              {data.interpretation}
            </p>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
