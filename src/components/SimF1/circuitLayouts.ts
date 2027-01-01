export interface CircuitLayout {
  name: string;
  points: Array<[number, number]>;
  /** Index of segment start where the start/finish line sits */
  startSegment?: number;
}

const DEFAULT_LAYOUT: CircuitLayout = {
  name: "Standard Circuit",
  points: [
    [120, 270],
    [280, 270],
    [430, 265],
    [515, 225],
    [535, 165],
    [480, 120],
    [390, 135],
    [340, 80],
    [245, 70],
    [175, 125],
    [110, 105],
    [65, 155],
    [70, 230],
  ],
};

// All 24 circuits on the 2027 F1 calendar (600x330 SVG viewBox)
const CIRCUIT_LAYOUTS: Record<string, CircuitLayout> = {
  "Albert Park Circuit": {
    name: "Albert Park Circuit",
    points: [
      [150, 270],
      [340, 270],
      [430, 245],
      [510, 255],
      [540, 195],
      [485, 150],
      [445, 95],
      [350, 70],
      [270, 95],
      [230, 145],
      [150, 115],
      [80, 155],
      [75, 220],
      [110, 265],
    ],
  },
  "Shanghai International Circuit": {
    name: "Shanghai International Circuit",
    points: [
      [140, 265],
      [360, 265],
      [405, 230],
      [375, 190],
      [445, 185],
      [525, 155],
      [535, 95],
      [475, 70],
      [360, 90],
      [250, 70],
      [165, 105],
      [185, 160],
      [110, 185],
      [75, 235],
    ],
  },
  "Suzuka International Racing Course": {
    name: "Suzuka International Racing Course",
    points: [
      [140, 255],
      [310, 255],
      [375, 220],
      [430, 245],
      [520, 220],
      [535, 155],
      [460, 125],
      [395, 165],
      [325, 140],
      [285, 80],
      [185, 70],
      [105, 95],
      [75, 155],
      [115, 205],
    ],
  },
  "Bahrain International Circuit": {
    name: "Bahrain International Circuit",
    points: [
      [155, 275],
      [395, 275],
      [445, 245],
      [420, 195],
      [495, 165],
      [530, 110],
      [465, 70],
      [345, 80],
      [310, 135],
      [235, 155],
      [215, 95],
      [125, 85],
      [80, 145],
      [95, 235],
    ],
  },
  "Jeddah Corniche Circuit": {
    name: "Jeddah Corniche Circuit",
    points: [
      [130, 270],
      [310, 275],
      [435, 255],
      [530, 220],
      [545, 170],
      [485, 145],
      [405, 155],
      [320, 125],
      [230, 100],
      [135, 75],
      [75, 95],
      [85, 145],
      [145, 175],
      [90, 220],
    ],
  },
  "Miami International Autodrome": {
    name: "Miami International Autodrome",
    points: [
      [145, 265],
      [395, 265],
      [505, 240],
      [535, 180],
      [475, 135],
      [385, 150],
      [350, 95],
      [255, 70],
      [170, 95],
      [135, 145],
      [75, 160],
      [70, 220],
    ],
  },
  "Circuit Gilles-Villeneuve": {
    name: "Circuit Gilles-Villeneuve",
    points: [
      [140, 265],
      [345, 265],
      [470, 245],
      [535, 195],
      [515, 145],
      [425, 155],
      [340, 125],
      [245, 105],
      [150, 95],
      [80, 125],
      [75, 185],
      [105, 235],
    ],
  },
  "Circuit de Monaco": {
    name: "Circuit de Monaco",
    points: [
      [150, 265],
      [330, 265],
      [420, 245],
      [495, 265],
      [535, 210],
      [485, 165],
      [435, 195],
      [385, 145],
      [420, 90],
      [345, 65],
      [255, 95],
      [185, 125],
      [115, 155],
      [80, 215],
    ],
  },
  "Circuit de Barcelona-Catalunya": {
    name: "Circuit de Barcelona-Catalunya",
    points: [
      [150, 270],
      [385, 270],
      [460, 230],
      [525, 195],
      [520, 125],
      [435, 80],
      [350, 105],
      [310, 165],
      [230, 165],
      [195, 95],
      [110, 95],
      [75, 165],
      [95, 235],
    ],
  },
  "Red Bull Ring": {
    name: "Red Bull Ring",
    points: [
      [150, 270],
      [390, 270],
      [510, 225],
      [530, 150],
      [445, 80],
      [325, 85],
      [260, 140],
      [175, 115],
      [95, 140],
      [75, 210],
    ],
  },
  "Silverstone Circuit": {
    name: "Silverstone Circuit",
    points: [
      [160, 270],
      [355, 270],
      [445, 240],
      [515, 250],
      [535, 185],
      [470, 145],
      [445, 85],
      [345, 70],
      [270, 115],
      [205, 85],
      [115, 105],
      [75, 175],
      [105, 240],
    ],
  },
  "Circuit de Spa-Francorchamps": {
    name: "Circuit de Spa-Francorchamps",
    points: [
      [150, 270],
      [295, 275],
      [410, 255],
      [510, 220],
      [535, 145],
      [465, 85],
      [370, 70],
      [315, 125],
      [240, 145],
      [185, 95],
      [95, 105],
      [70, 175],
      [105, 240],
    ],
  },
  Hungaroring: {
    name: "Hungaroring",
    points: [
      [150, 270],
      [380, 270],
      [485, 240],
      [530, 175],
      [465, 120],
      [395, 145],
      [345, 95],
      [255, 75],
      [195, 130],
      [125, 115],
      [75, 175],
      [95, 240],
    ],
  },
  "Algarve International Circuit": {
    name: "Algarve International Circuit",
    points: [
      [145, 265],
      [395, 265],
      [505, 225],
      [530, 155],
      [455, 95],
      [365, 125],
      [295, 75],
      [195, 80],
      [145, 140],
      [80, 165],
      [75, 230],
    ],
  },
  "Autodromo Nazionale Monza": {
    name: "Autodromo Nazionale Monza",
    points: [
      [130, 265],
      [430, 265],
      [455, 245],
      [515, 220],
      [530, 140],
      [455, 80],
      [310, 75],
      [220, 105],
      [145, 125],
      [80, 165],
      [75, 235],
    ],
  },
  "Madring Circuit": {
    name: "Madring Circuit",
    points: [
      [150, 265],
      [365, 265],
      [475, 240],
      [525, 175],
      [475, 105],
      [370, 80],
      [275, 115],
      [205, 85],
      [115, 115],
      [75, 185],
      [100, 245],
    ],
  },
  "Baku City Circuit": {
    name: "Baku City Circuit",
    points: [
      [110, 270],
      [460, 270],
      [530, 235],
      [525, 145],
      [445, 125],
      [375, 160],
      [325, 105],
      [230, 75],
      [140, 95],
      [95, 155],
      [75, 225],
    ],
  },
  "Marina Bay Street Circuit": {
    name: "Marina Bay Street Circuit",
    points: [
      [145, 270],
      [370, 270],
      [485, 245],
      [530, 185],
      [475, 130],
      [395, 145],
      [345, 85],
      [245, 75],
      [175, 115],
      [110, 110],
      [70, 165],
      [85, 235],
    ],
  },
  "Circuit of the Americas": {
    name: "Circuit of the Americas",
    points: [
      [140, 265],
      [340, 265],
      [445, 230],
      [530, 175],
      [510, 105],
      [410, 85],
      [330, 125],
      [245, 85],
      [170, 120],
      [120, 175],
      [75, 215],
      [90, 255],
    ],
  },
  "Autódromo Hermanos Rodríguez": {
    name: "Autódromo Hermanos Rodríguez",
    points: [
      [130, 265],
      [420, 265],
      [520, 235],
      [535, 165],
      [465, 105],
      [355, 85],
      [270, 115],
      [200, 155],
      [135, 125],
      [80, 170],
      [75, 235],
    ],
  },
  "Autódromo José Carlos Pace": {
    name: "Autódromo José Carlos Pace",
    points: [
      [145, 265],
      [385, 265],
      [505, 225],
      [530, 150],
      [455, 85],
      [345, 85],
      [275, 140],
      [215, 180],
      [145, 145],
      [85, 175],
      [80, 235],
    ],
  },
  "Las Vegas Strip Circuit": {
    name: "Las Vegas Strip Circuit",
    points: [
      [120, 265],
      [445, 265],
      [530, 225],
      [525, 130],
      [425, 95],
      [275, 95],
      [175, 125],
      [95, 110],
      [75, 175],
      [85, 235],
    ],
  },
  "Lusail International Circuit": {
    name: "Lusail International Circuit",
    points: [
      [145, 270],
      [410, 270],
      [515, 230],
      [535, 155],
      [465, 90],
      [360, 80],
      [285, 120],
      [215, 90],
      [125, 115],
      [75, 180],
      [95, 240],
    ],
  },
  "Yas Marina Circuit": {
    name: "Yas Marina Circuit",
    points: [
      [140, 270],
      [385, 270],
      [505, 240],
      [535, 170],
      [475, 105],
      [375, 85],
      [285, 125],
      [205, 90],
      [115, 120],
      [75, 185],
      [95, 245],
    ],
  },
};

export const getCircuitLayout = (circuitName?: string): CircuitLayout => {
  if (!circuitName) return DEFAULT_LAYOUT;
  if (CIRCUIT_LAYOUTS[circuitName]) return CIRCUIT_LAYOUTS[circuitName];
  const lower = circuitName.toLowerCase();
  for (const [k, v] of Object.entries(CIRCUIT_LAYOUTS)) {
    if (k.toLowerCase().includes(lower) || lower.includes(k.toLowerCase())) {
      return v;
    }
  }
  return DEFAULT_LAYOUT;
};

/** Arc-length parameterized sampling so cars move smoothly at constant speed along straights and corners. */
export const sampleCircuitByArcLength = (
  points: Array<[number, number]>,
  tNorm: number,
): { x: number; y: number } => {
  const n = points.length;
  if (n === 0) return { x: 300, y: 165 };
  if (n === 1) return { x: points[0][0], y: points[0][1] };

  const segLens: number[] = [];
  let totalLen = 0;
  for (let i = 0; i < n; i++) {
    const a = points[i];
    const b = points[(i + 1) % n];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    segLens.push(len);
    totalLen += len;
  }
  if (totalLen === 0) return { x: points[0][0], y: points[0][1] };

  const wrapped = ((tNorm % 1) + 1) % 1;
  let target = wrapped * totalLen;
  for (let i = 0; i < n; i++) {
    const len = segLens[i];
    if (target <= len || i === n - 1) {
      const frac = len > 0 ? target / len : 0;
      const a = points[i];
      const b = points[(i + 1) % n];
      return {
        x: a[0] + (b[0] - a[0]) * frac,
        y: a[1] + (b[1] - a[1]) * frac,
      };
    }
    target -= len;
  }
  return { x: points[0][0], y: points[0][1] };
};
