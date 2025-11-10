export interface TroubleshootingFAQ {
  question: string;
  answer: string;
  category: string;
}

export const troubleshooting: TroubleshootingFAQ[] = [
  {
    question: "My baby wakes up when the white noise stops. What should I do?",
    answer: "This is very common! Sudden silence can startle babies during their natural sleep transitions. Solution: Keep the white noise playing continuously throughout the entire sleep period - don't use a timer. If you're concerned about all-night use, rest assured that consistent, appropriately-volumed white noise is safe and actually helps babies sleep more soundly by masking environmental disruptions.",
    category: "Sound Duration"
  },
  {
    question: "The white noise doesn't seem to calm my baby. Am I doing something wrong?",
    answer: "Try these adjustments: 1) Increase the volume temporarily - newborns came from a loud womb (85-90 dB), so they may need louder sound initially. 2) Switch sound types - try pure white noise, pink noise, or womb sounds instead of nature sounds. 3) Ensure the sound is continuous without gaps or variations. 4) Combine with other calming techniques (swaddling, gentle motion, pacifier). Give it at least 3-5 days of consistent use before deciding it's not working.",
    category: "Effectiveness"
  },
  {
    question: "Is white noise too loud for my baby? How do I know if it's safe?",
    answer: "Keep white noise at or below 50 decibels and place the machine at least 7 feet away from the crib. You can download a decibel meter app on your phone to measure the sound level at your baby's sleep location. If you can comfortably have a conversation over the sound, it's likely at a safe level. The sound should be audible but not overwhelming - you should still clearly hear if your baby cries.",
    category: "Volume Concerns"
  },
  {
    question: "My baby startles or cries when I turn on the white noise. What's happening?",
    answer: "Some babies are initially sensitive to sudden sounds. Solutions: 1) Start with a lower volume and gradually increase over several days. 2) Turn on the sound machine BEFORE placing baby in the crib, so the sound is already present. 3) Introduce the sound during calm, awake time first so baby becomes familiar with it in a non-stressful context. 4) Try different sound types - some babies prefer deeper brown noise or softer pink noise over harsh white noise.",
    category: "Initial Resistance"
  },
  {
    question: "Will my baby become dependent on white noise and never sleep without it?",
    answer: "While babies can develop a positive sleep association with white noise, this isn't necessarily a problem - many adults use fans or sound machines too! If you want to wean off it later, you can do so gradually (around 2-3 years old or later). The benefits of better sleep now typically outweigh concerns about future dependence. Many families continue using white noise through childhood and find it helpful during transitions like moving to a big kid bed.",
    category: "Dependency Concerns"
  },
  {
    question: "My baby has colic/reflux and white noise isn't helping. Now what?",
    answer: "White noise alone won't cure colic or reflux, but it can be one helpful tool. For colicky babies: 1) Try louder white noise (60 dB) combined with the 5 S's (swaddle, side position, shushing, swinging, sucking). 2) For reflux, work with your pediatrician on positioning and feeding strategies first. 3) Consider that baby might be overtired - watch wake windows carefully. 4) Give techniques at least a week to work, as some babies take time to respond. Always consult your pediatrician for persistent crying or discomfort.",
    category: "Medical Concerns"
  },
  {
    question: "What's the difference between white, pink, and brown noise? Which is best?",
    answer: "White noise contains all frequencies equally (like static). Pink noise is deeper with more low frequencies (like steady rain). Brown noise is even deeper with the most low frequencies (like a waterfall or strong wind). For newborns, try white noise or pink noise first. Older babies (6+ months) often prefer brown or pink noise. Experiment to see what your baby responds to best - every baby is different. Pure noise types are generally more effective than nature sounds with varying pitches.",
    category: "Sound Types"
  },
  {
    question: "Can I use white noise for naps if I don't use it at night (or vice versa)?",
    answer: "While any white noise is better than none, consistency is key for best results. Using it for ALL sleep times (naps and nighttime) helps create a stronger sleep association and provides better masking of household noise during daytime naps. If you can only use it for one, prioritize whichever sleep period is most disrupted. However, babies benefit most when the sleep environment is as consistent as possible across all sleep sessions.",
    category: "Consistency"
  },
  {
    question: "My older baby (6+ months) suddenly stopped sleeping well. Should I change the white noise?",
    answer: "Sleep regressions are normal at 4, 6, 8-10, and 12 months due to developmental milestones. Don't immediately change what's working! Keep the white noise consistent. Instead: 1) Review wake windows - most sleep issues stem from schedule problems. 2) Ensure the room is very dark and cool. 3) Stick to your bedtime routine. 4) Give baby space to practice self-soothing. If you do want to adjust the sound, try switching to deeper pink or brown noise, but maintain the same volume and duration.",
    category: "Sleep Regressions"
  },
  {
    question: "Is it safe to use white noise every single night for months or years?",
    answer: "Yes! When used at appropriate volumes (50 dB or lower) and proper distance (7+ feet from baby), white noise is safe for continuous, long-term use. Many families use white noise throughout childhood and even into adulthood. The American Academy of Pediatrics' main caution is about volume and proximity, not duration of use. The sleep benefits - deeper sleep, easier transitions between sleep cycles, and reduced night wakings - typically far outweigh any theoretical concerns about long-term use.",
    category: "Long-term Safety"
  }
];
