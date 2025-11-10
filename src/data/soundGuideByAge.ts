export interface AgeGuide {
  ageRange: string;
  icon: string;
  recommendedSounds: string[];
  reasoning: string;
  volumeGuidance: string;
  tips: string[];
}

export const soundGuideByAge: AgeGuide[] = [
  {
    ageRange: "Newborn (0-3 months)",
    icon: "👶",
    recommendedSounds: [
      "White Noise",
      "Pink Noise",
      "Womb Sounds",
      "Heartbeat"
    ],
    reasoning: "Newborns are transitioning from the loud womb environment (85-90 dB). They respond best to consistent, monotonous sounds that mimic the familiar whooshing they heard in utero. These sounds help activate their calming reflex and provide comfort during the fourth trimester.",
    volumeGuidance: "50 dB (similar to a quiet shower). Can start slightly louder (60 dB) for very fussy newborns, but reduce within a few weeks.",
    tips: [
      "Keep the sound machine on continuously during all sleep",
      "Position at least 7 feet from the crib",
      "Use during naps and nighttime consistently",
      "Combine with other 5 S's: swaddle, side position, shushing, swinging, sucking"
    ]
  },
  {
    ageRange: "Infant (3-6 months)",
    icon: "🍼",
    recommendedSounds: [
      "White Noise",
      "Pink Noise",
      "Brown Noise",
      "Fan Sounds"
    ],
    reasoning: "By this age, babies are becoming more aware of their environment and are easily distracted by household noises. Consistent background noise masks disruptions and helps them link sleep cycles as they develop more mature sleep patterns.",
    volumeGuidance: "45-50 dB (soft conversation level). Maintain consistent volume throughout sleep periods.",
    tips: [
      "Continue using sound for all sleep times",
      "Choose deeper sounds (pink/brown noise) as baby matures",
      "Help baby learn to self-soothe with consistent sound cues",
      "Ensure room is dark and cool (68-72°F) alongside sound"
    ]
  },
  {
    ageRange: "Older Baby (6-12 months)",
    icon: "🧸",
    recommendedSounds: [
      "Brown Noise",
      "Pink Noise",
      "Gentle Rain",
      "Ocean Waves"
    ],
    reasoning: "Older babies are navigating major developmental milestones (crawling, standing, teething) that can disrupt sleep. Deeper, more consistent sounds help buffer environmental noise and provide continuity as they become lighter sleepers and more mobile.",
    volumeGuidance: "40-50 dB (quiet background noise). Lower than newborn stage but loud enough to mask household sounds.",
    tips: [
      "Maintain consistency even during sleep regressions",
      "Consider portable options for travel and daycare naps",
      "Use as part of a strong bedtime routine",
      "Don't turn off when baby seems to be sleeping well - consistency is key"
    ]
  },
  {
    ageRange: "Toddler (12+ months)",
    icon: "🎈",
    recommendedSounds: [
      "Pink Noise",
      "Brown Noise",
      "Gentle Nature Sounds",
      "Soft Rain"
    ],
    reasoning: "Toddlers benefit from white noise to maintain sleep quality during transitions (crib to bed, dropping naps, nighttime fears). The familiar sound provides security and helps them return to sleep independently during night wakings.",
    volumeGuidance: "35-45 dB (very soft background). Can be lower than infant stages as toddlers sleep more soundly.",
    tips: [
      "Involve toddler in choosing their 'sleep sound' for buy-in",
      "Use consistently even as sleep improves",
      "Can begin gradual weaning after age 2 if desired",
      "Helpful during potty training transitions and big kid bed moves",
      "Consider continuing through preschool years - there's no rush to stop"
    ]
  }
];
