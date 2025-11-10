export interface AAPGuideline {
  guideline: string;
  explanation: string;
  category: string;
  source?: string;
}

export const aapGuidelines: AAPGuideline[] = [
  {
    guideline: "Always place baby on their back to sleep",
    explanation: "Back sleeping significantly reduces the risk of Sudden Infant Death Syndrome (SIDS). This applies to every sleep time - naps and nighttime - until baby's first birthday. Once baby can roll both ways independently (usually 4-6 months), you don't need to reposition them if they roll during sleep.",
    category: "Sleep Position",
    source: "https://www.healthychildren.org/English/ages-stages/baby/sleep/Pages/A-Parents-Guide-to-Safe-Sleep.aspx"
  },
  {
    guideline: "Use a firm, flat sleep surface",
    explanation: "Babies should sleep on a firm mattress covered by a fitted sheet with no other bedding. Avoid soft surfaces, inclined sleepers, car seats for routine sleep, or any product that requires restraints. The crib, bassinet, or play yard should meet current CPSC safety standards.",
    category: "Sleep Environment",
    source: "https://www.healthychildren.org/English/ages-stages/baby/sleep/Pages/A-Parents-Guide-to-Safe-Sleep.aspx"
  },
  {
    guideline: "Keep the crib clear - no loose blankets, pillows, or toys",
    explanation: "The sleep area should contain only the baby and their fitted sheet. No bumper pads (even mesh), blankets, pillows, stuffed animals, or positioning devices. These items increase suffocation risk. If you're concerned about warmth, use a sleep sack or wearable blanket instead of loose blankets.",
    category: "Sleep Environment",
    source: "https://www.healthychildren.org/English/ages-stages/baby/sleep/Pages/A-Parents-Guide-to-Safe-Sleep.aspx"
  },
  {
    guideline: "Room-share without bed-sharing for at least 6 months",
    explanation: "The AAP recommends keeping baby's sleep area in your room (but on a separate surface) for at least the first 6 months, ideally for the first year. This arrangement reduces SIDS risk by up to 50% while allowing easy access for nighttime feeding and monitoring.",
    category: "Sleep Environment",
    source: "https://www.healthychildren.org/English/ages-stages/baby/sleep/Pages/A-Parents-Guide-to-Safe-Sleep.aspx"
  },
  {
    guideline: "Keep sound machines at safe volume and distance",
    explanation: "White noise machines should not exceed 50 decibels at the baby's ear level (about the volume of a quiet conversation or gentle shower). Place the machine at least 7 feet away from the crib and never inside it. Prolonged exposure to loud noise can potentially affect hearing development.",
    category: "Sound Machine Safety",
    source: "https://publications.aap.org/pediatrics/article/133/4/677/32852/Infant-Sleep-Machines-and-Hazardous-Sound-Pressure"
  },
  {
    guideline: "Maintain room temperature between 68-72°F (20-22°C)",
    explanation: "Overheating increases SIDS risk. Keep the room comfortably cool - if you're comfortable in a short-sleeve shirt, the temperature is likely right for baby. Watch for signs of overheating: sweating, damp hair, flushed cheeks, heat rash, or rapid breathing. Dress baby in no more than one additional layer than you're wearing.",
    category: "Temperature",
    source: "https://www.healthychildren.org/English/ages-stages/baby/sleep/Pages/A-Parents-Guide-to-Safe-Sleep.aspx"
  },
  {
    guideline: "Offer a pacifier at sleep time",
    explanation: "Offering a pacifier at nap time and bedtime reduces SIDS risk. If breastfeeding, wait until nursing is well established (around 3-4 weeks) before introducing a pacifier. It's okay if the pacifier falls out after baby falls asleep - don't reinsert it. Never force a pacifier if baby refuses it.",
    category: "Sleep Environment",
    source: "https://www.healthychildren.org/English/ages-stages/baby/sleep/Pages/A-Parents-Guide-to-Safe-Sleep.aspx"
  },
  {
    guideline: "Avoid sleep positioners and weighted products",
    explanation: "Do not use any products that claim to keep baby in a certain position, including wedges, rolled blankets, or specialized positioning devices. Never use weighted swaddles, blankets, or sleep sacks - these can restrict breathing. Plain, lightweight swaddles are safe until baby shows signs of rolling (usually 2-4 months).",
    category: "Sleep Environment",
    source: "https://www.healthychildren.org/English/ages-stages/baby/sleep/Pages/A-Parents-Guide-to-Safe-Sleep.aspx"
  },
  {
    guideline: "Ensure smoke-free environment",
    explanation: "Never smoke during pregnancy or allow smoking around your baby. Exposure to secondhand smoke significantly increases SIDS risk. This includes not smoking in your home, car, or anywhere near baby's sleep environment. Ask visitors to smoke outside and away from areas baby will be.",
    category: "Sleep Environment",
    source: "https://www.healthychildren.org/English/ages-stages/baby/sleep/Pages/A-Parents-Guide-to-Safe-Sleep.aspx"
  },
  {
    guideline: "Consider supervised tummy time while awake",
    explanation: "While 'back to sleep' is crucial, tummy time while baby is awake and supervised helps develop neck and shoulder strength, prevents flat head syndrome, and supports motor development. Start with 3-5 minutes several times a day and gradually increase as baby gets stronger and more comfortable.",
    category: "Sleep Position",
    source: "https://www.healthychildren.org/English/ages-stages/baby/sleep/Pages/Back-to-Sleep-Tummy-to-Play.aspx"
  },
  {
    guideline: "Breastfeed if possible - it reduces SIDS risk",
    explanation: "Any amount of breastfeeding reduces SIDS risk, with exclusive breastfeeding providing the most protection. The AAP recommends breastfeeding for at least 6 months. If breastfeeding isn't possible, formula feeding with safe sleep practices is still important for reducing SIDS risk.",
    category: "General Health",
    source: "https://www.healthychildren.org/English/ages-stages/baby/sleep/Pages/A-Parents-Guide-to-Safe-Sleep.aspx"
  },
  {
    guideline: "Ensure regular prenatal care and well-child visits",
    explanation: "Regular medical care and keeping baby up-to-date on vaccinations are associated with reduced SIDS risk. Immunizations do not increase SIDS risk - in fact, recent evidence suggests they may provide a protective effect. Never skip recommended check-ups.",
    category: "General Health",
    source: "https://www.healthychildren.org/English/ages-stages/baby/sleep/Pages/A-Parents-Guide-to-Safe-Sleep.aspx"
  }
];
