import { useState } from 'react';
import { motion } from 'motion/react';

interface ElevationStop {
  id: string;
  name: string;
  elevation: number;
  x: number;
  y: number;
  note: string;
}

const ELEVATION_STOPS: ElevationStop[] = [
  {
    id: 'enguri-gorge',
    name: 'ენგურის კანიონი',
    elevation: 450,
    x: 60,
    y: 235,
    note: 'ქვემო წელის ღრმა ტექტონიკური ხეობა და ენგურჰესის წყალსაცავის ზონა.',
  },
  {
    id: 'lentekhi',
    name: 'ლენტეხი',
    elevation: 760,
    x: 195,
    y: 215,
    note: 'ქვემო სვანეთის ადმინისტრაციული ცენტრი მდინარე ცხენისწყლის ხეობაში.',
  },
  {
    id: 'mestia',
    name: 'მესტია',
    elevation: 1500,
    x: 345,
    y: 175,
    note: 'ზემო სვანეთის ცენტრი მულხურისა და მესტიაჭალის შესართავთან.',
  },
  {
    id: 'ushguli',
    name: 'უშგული',
    elevation: 2150,
    x: 495,
    y: 145,
    note: 'ევროპის ერთ-ერთი უმაღლესი მუდმივად დასახლებული მაღალმთიანი თემი.',
  },
  {
    id: 'zagaro',
    name: 'ზაგარო',
    elevation: 2623,
    x: 635,
    y: 122,
    note: 'სვანეთის ქედზე გამავალი უღელტეხილი, რომელიც ზემო და ქვემო სვანეთს აერთებს.',
  },
  {
    id: 'ushba',
    name: 'უშბა',
    elevation: 4710,
    x: 785,
    y: 52,
    note: 'კავკასიონის ორმწვერვალიანი გრანიტის მასივი მყინვარული კალთებით.',
  },
  {
    id: 'tetnuldi',
    name: 'თეთნულდი',
    elevation: 4858,
    x: 925,
    y: 44,
    note: 'მყინვარებით დაფარული თოვლიანი კონუსი მთავარ წყალგამყოფ ქედზე.',
  },
  {
    id: 'shkhara',
    name: 'შხარა',
    elevation: 5193,
    x: 1085,
    y: 26,
    note: 'საქართველოს უმაღლესი მწვერვალი და კავკასიონის ბეზენგის კედლის გვირგვინი.',
  },
];

export function ElevationProfileStrip() {
  const [selectedStop, setSelectedStop] = useState<ElevationStop>(ELEVATION_STOPS[7]);

  const profilePath =
    'M 30 245 L 60 235 L 195 215 L 345 175 L 495 145 L 635 122 L 785 52 L 925 44 L 1085 26 L 1160 64';
  const areaPath = `${profilePath} L 1160 270 L 30 270 Z`;

  return (
    <div className="rounded-2xl bg-[#0b1119]/62 backdrop-blur-2xl border border-white/14 p-5 sm:p-8 lg:p-9 shadow-2xl">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-mono tracking-wider text-[#d49b54] mb-2">
                ჰიფსომეტრიული პროფილი · 450 მ — 5,193 მ
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#f4f1ea] text-balance">
                სვანეთის სიმაღლებრივი ჭრილი
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#9caab8] max-w-md">
              აირჩიეთ წერტილი გრაფიკზე კონკრეტული გეოგრაფიული პუნქტის სიმაღლისა და დახასიათების
              სანახავად.
            </p>
          </div>

          <div className="w-full overflow-x-auto pb-2">
            <svg
              viewBox="0 0 1180 280"
              className="w-full min-w-[640px] h-auto select-none"
              role="img"
              aria-label="სვანეთის სიმაღლებრივი პროფილის დიაგრამა"
            >
              <defs>
                <linearGradient id="alpineAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#d49b54" stopOpacity="0.34" />
                  <stop offset="60%" stopColor="#3b8296" stopOpacity="0.14" />
                  <stop offset="100%" stopColor="#0b1017" stopOpacity="0.02" />
                </linearGradient>
              </defs>

              {/* Horizontal Altitude Reference Lines */}
              {[60, 120, 180, 240].map((lineY, i) => (
                <g key={lineY}>
                  <line
                    x1="30"
                    y1={lineY}
                    x2="1160"
                    y2={lineY}
                    stroke="rgba(255,255,255,0.07)"
                    strokeDasharray="4 6"
                  />
                  <text
                    x="10"
                    y={lineY + 4}
                    fill="#6b7a8c"
                    fontSize="10"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {4 - i}კმ
                  </text>
                </g>
              ))}

              {/* Shaded Mountain Cross-Section */}
              <motion.path
                d={areaPath}
                fill="url(#alpineAreaGrad)"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.9 }}
              />

              {/* Animated Elevation Ridge Line */}
              <motion.path
                d={profilePath}
                fill="none"
                stroke="#d49b54"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.3, ease: [0.16, 1, 0.3, 1] }}
              />

              {/* Interactive Elevation Nodes */}
              {ELEVATION_STOPS.map((stop) => {
                const isSelected = stop.id === selectedStop.id;
                return (
                  <g
                    key={stop.id}
                    className="cursor-pointer"
                    onClick={() => setSelectedStop(stop)}
                    onMouseEnter={() => setSelectedStop(stop)}
                  >
                    <line
                      x1={stop.x}
                      y1={stop.y}
                      x2={stop.x}
                      y2={266}
                      stroke={isSelected ? 'rgba(212,155,84,0.45)' : 'rgba(255,255,255,0.08)'}
                      strokeWidth="1"
                    />
                    <circle
                      cx={stop.x}
                      cy={stop.y}
                      r={isSelected ? 7 : 4.5}
                      fill={isSelected ? '#d49b54' : '#0f1722'}
                      stroke="#d49b54"
                      strokeWidth="2"
                    />
                    <text
                      x={stop.x}
                      y={stop.y - 12}
                      textAnchor="middle"
                      fill={isSelected ? '#f4f1ea' : '#9caab8'}
                      fontSize="11"
                      fontFamily="Noto Sans Georgian, sans-serif"
                      fontWeight={isSelected ? '600' : '400'}
                    >
                      {stop.name}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Active Point Details Bar */}
          <div className="mt-5 pt-5 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-baseline gap-4">
              <span className="font-display text-xl font-semibold text-[#f4f1ea]">
                {selectedStop.name}
              </span>
              <span className="font-mono text-sm text-[#d49b54] tabular-nums">
                {selectedStop.elevation.toLocaleString('en-US')} მ ზ.დ.
              </span>
            </div>
            <p className="text-sm text-[#b8c4d0] max-w-2xl leading-relaxed">
              {selectedStop.note}
            </p>
          </div>
    </div>
  );
}
