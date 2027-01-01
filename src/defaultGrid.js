const c = (title = '', tag = null, notes = '') => ({ title, notes, tag })

// Cemented 9x9 Mandala Grid data
export const DEFAULT_GRID = [
  // Row 0
  [
    c('Gym 2x a week', 'habit'),
    c('Creatine', 'habit'),
    c('Walk 5K everyday', 'habit'),
    c('Know I am worthy of investment', 'mindset'),
    c('Meditate 4x a week', 'habit'),
    c('"all or nothing" is a false framework', 'mindset'),
    c(),
    c('Send love to people I have friction with', 'mindset'),
    c('Hold my rose quartz', 'mindset'),
  ],
  // Row 1
  [
    c('Caloric Deficit', 'habit'),
    c('Physical Fitness'),
    c('Sport 2x a week', 'habit'),
    c('Affirmation rosary', 'habit'),
    c('Mental Patience'),
    c('Hold patience stone', 'mindset'),
    c("Remember people's birthdays", 'once_off'),
    c('Better Friend & Person'),
    c('Listen to people more', 'mindset'),
  ],
  // Row 2
  [
    c('Max 2 slut meals a week', 'limits'),
    c('Track food & progress', 'habit'),
    c('Whole foods', 'mindset'),
    c('Someone else success is not my failure', 'mindset'),
    c('Box breathing', 'mindset'),
    c('Know that starting is the hardest part', 'mindset'),
    c('Say good morning to people', 'mindset'),
    c('See friends 1x a month', 'habit'),
    c('Share a compliment if I think it', 'mindset'),
  ],
  // Row 3
  [
    c(),
    c('3× 3h work sessions a week', 'habit'),
    c('Note everything on calander', 'mindset'),
    c('Physical Fitness'),
    c('Mental Patience'),
    c('Better Friend & Person'),
    c(),
    c('No phone past 10pm', 'mindset'),
    c(),
  ],
  // Row 4
  [
    c('Work in libraries/outside', 'habit'),
    c('Career sucess'),
    c('Attend networking events', 'habit'),
    c('Career sucess'),
    c('Become a secure person'),
    c('Unaddiction'),
    c('Max 2 slut meals per week', 'limits'),
    c('Unaddiction'),
    c('Park phone in phone garage', 'mindset'),
  ],
  // Row 5
  [
    c(),
    c('Listen to focus music while working', 'habit'),
    c('If you think it, do it that moment', 'mindset'),
    c('Aesthetic'),
    c('Knoweldge'),
    c('Sleep'),
    c(),
    c('Chips/sweets max 2x per week', 'limits'),
    c(),
  ],
  // Row 6
  [
    c(),
    c('Research and buy clothes that I like', 'habit'),
    c('Get baby hair perm', 'once_off'),
    c(),
    c('Listen to the news podcast', 'habit'),
    c('Read poetry', 'habit'),
    c(),
    c('Windown alarm at 10:30pm', 'habit'),
    c('No electronics before bed', 'mindset'),
  ],
  // Row 7
  [
    c('Wear Sunscreen', 'habit'),
    c('Aesthetic'),
    c('Do a colour analysis', 'once_off'),
    c('Real Philosophy articles', 'habit'),
    c('Knoweldge'),
    c('Write the opinion pieces', 'habit'),
    c('Stretch before bed', 'habit'),
    c('Sleep'),
    c('Meditate before bed', 'habit'),
  ],
  // Row 8
  [
    c('Make looks improvement plan', 'mindset'),
    c('Invest in makeup knowledge', 'mindset'),
    c(),
    c(),
    c('Read Books', 'habit'),
    c('Practice Chinese 3x a week', 'habit'),
    c(),
    c('Wakeup at 8am regardless', 'mindset'),
    c(),
  ],
]

export function cloneDefaultGrid() {
  return DEFAULT_GRID.map((row) => row.map((cell) => ({ ...cell })))
}
