import React from 'react';
import { ChartData } from '@/hooks/use-birthchart';

interface ChartWheelProps {
  data: ChartData;
}

const ZODIAC_SIGNS = [
  { name: 'Aries', symbol: '♈' },
  { name: 'Taurus', symbol: '♉' },
  { name: 'Gemini', symbol: '♊' },
  { name: 'Cancer', symbol: '♋' },
  { name: 'Leo', symbol: '♌' },
  { name: 'Virgo', symbol: '♍' },
  { name: 'Libra', symbol: '♎' },
  { name: 'Scorpio', symbol: '♏' },
  { name: 'Sagittarius', symbol: '♐' },
  { name: 'Capricorn', symbol: '♑' },
  { name: 'Aquarius', symbol: '♒' },
  { name: 'Pisces', symbol: '♓' },
];

export function ChartWheel({ data }: ChartWheelProps) {
  const size = 400;
  const center = size / 2;
  const radius = size * 0.45;
  const innerRadius = radius * 0.65;
  
  // The ascendant defines the left horizontal axis (180 degrees in standard polar coordinates)
  // We rotate the entire wheel so the ascendant degree points to 180 (9 o'clock)
  const ascendantOffset = data.ascendantDegree;
  const rotation = 180 - ascendantOffset;

  return (
    <div className="relative w-full max-w-[400px] aspect-square mx-auto my-8">
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="w-full h-full text-foreground/80 drop-shadow-sm"
        style={{ transform: `rotate(${rotation}deg)` }}
      >
        {/* Outer and Inner Rings */}
        <circle cx={center} cy={center} r={radius} fill="transparent" stroke="currentColor" strokeWidth="1" className="opacity-20" />
        <circle cx={center} cy={center} r={innerRadius} fill="transparent" stroke="currentColor" strokeWidth="1" className="opacity-20" />
        <circle cx={center} cy={center} r={radius + 8} fill="transparent" stroke="currentColor" strokeWidth="0.5" className="opacity-10" />

        {/* Zodiac Segments (30 degrees each) */}
        {ZODIAC_SIGNS.map((sign, index) => {
          const startAngle = index * 30;
          const endAngle = (index + 1) * 30;
          const midAngle = startAngle + 15;
          
          // Math for lines
          const startX = center + radius * Math.cos((startAngle * Math.PI) / 180);
          const startY = center + radius * Math.sin((startAngle * Math.PI) / 180);
          const innerX = center + innerRadius * Math.cos((startAngle * Math.PI) / 180);
          const innerY = center + innerRadius * Math.sin((startAngle * Math.PI) / 180);

          // Position for Zodiac Symbol
          const textRadius = radius * 0.825;
          const textX = center + textRadius * Math.cos((midAngle * Math.PI) / 180);
          const textY = center + textRadius * Math.sin((midAngle * Math.PI) / 180);

          return (
            <g key={sign.name}>
              {/* Spoke Line */}
              <line x1={innerX} y1={innerY} x2={startX} y2={startY} stroke="currentColor" strokeWidth="1" className="opacity-15" />
              
              {/* Zodiac Symbol */}
              <text
                x={textX}
                y={textY}
                fontSize="18"
                textAnchor="middle"
                dominantBaseline="central"
                className="fill-current opacity-60 font-serif"
                transform={`rotate(${-rotation}, ${textX}, ${textY})`} // Counter-rotate so symbols stay upright
              >
                {sign.symbol}
              </text>
            </g>
          );
        })}

        {/* Planets */}
        {data.planets.map((planet) => {
          const angle = planet.eclipticLongitude;
          const planetRadius = innerRadius * 0.7; // Place inside the inner circle
          const px = center + planetRadius * Math.cos((angle * Math.PI) / 180);
          const py = center + planetRadius * Math.sin((angle * Math.PI) / 180);

          return (
            <g key={planet.name}>
              {/* Planet line to center */}
              <line x1={center} y1={center} x2={px} y2={py} stroke="currentColor" strokeWidth="0.5" className="opacity-10" />
              
              {/* Planet Dot */}
              <circle cx={px} cy={py} r="3" className="fill-primary" />
              
              {/* Planet Symbol */}
              <text
                x={px}
                y={py - 12}
                fontSize="16"
                textAnchor="middle"
                dominantBaseline="central"
                className="fill-primary font-bold drop-shadow-sm"
                transform={`rotate(${-rotation}, ${px}, ${py - 12})`} // Counter-rotate
              >
                {planet.symbol}
              </text>
            </g>
          );
        })}

        {/* Center decorative element */}
        <circle cx={center} cy={center} r="6" className="fill-accent stroke-accent-foreground opacity-50" strokeWidth="1" />
        
        {/* Ascendant Marker (Always at 180 degrees visually, which is mapped by rotation) */}
        <g transform={`rotate(${ascendantOffset}, ${center}, ${center})`}>
           <line x1={center - radius - 10} y1={center} x2={center - innerRadius + 10} y2={center} stroke="currentColor" strokeWidth="2" className="opacity-40" />
           <polygon points={`${center - radius - 15},${center} ${center - radius - 5},${center - 5} ${center - radius - 5},${center + 5}`} className="fill-current opacity-40" />
        </g>
      </svg>
    </div>
  );
}
