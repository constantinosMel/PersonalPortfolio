// What the app pages say. Keep it true to each app's current App Store description (asc metadata pull --app <id>):
// a claim here that the app doesn't back up is worse for search and AI answers than saying less.

export const APPS = [
  {
    id: 'focuslock', appId: '6504156620', name: 'Focus Lock', storeName: 'Focus Lock - Block Apps', path: '/apps/focus-lock',
    icon: '/assets/images/apps/focus-lock.png', os: 'iOS, iPadOS, macOS', category: 'ProductivityApplication', languages: ['en'],
    store: 'https://apps.apple.com/app/focus-lock-block-apps/id6504156620',
    shots: [1, 2, 3, 4].map(i => `/assets/images/apps/focuslock/shot${i}.jpg`),
    nav: [['Support', '/apps/focus-lock/support'], ['Privacy', '/apps/focus-lock/privacy'], ['Terms', '/apps/focus-lock/terms']],
    title: 'Focus Lock – App blocker and Pomodoro timer for iPhone, no subscription',
    description: 'Focus Lock blocks distracting apps during focus sessions, even when it is closed. A Pomodoro timer with breaks, Lock Screen countdown and ambient sounds. Pay once, no subscription.',
    summary: 'An app blocker and Pomodoro focus timer for iPhone, iPad and Mac: it blocks distracting apps during focus sessions, even when closed, with a Lock Screen countdown. Free with 3 blocking sessions; Pro is a one-time purchase, not a subscription.',
    h1: 'Focus Lock: block distracting apps while you focus',
    lead: 'Start a focus session and Focus Lock blocks your distracting apps until your break. Blocking keeps working even if you close the app, and the countdown follows you on the Lock Screen.',
    sections: [['What it does', [
      ['Block every app with one tap', 'Or pick exactly which apps and categories to block, and keep the apps you need on an allowed list.'],
      ['Works when the app is closed', 'Blocking, breaks and reminders carry on even when Focus Lock isn’t open.'],
      ['Lock Screen and Dynamic Island', 'Follow your focus or break countdown in a Live Activity.'],
      ['A Pomodoro timer your way', 'Set the length of focus and break times and the number of sessions.'],
      ['Sounds, wallpapers and quotes', 'Ambient sounds that keep playing with the screen locked, calm wallpapers, and motivational quotes in widgets.'],
      ['Pay once', 'Free to use with 3 sessions of app blocking. Focus Lock Pro is a one-time purchase, not a subscription, for all your devices and your family with Family Sharing.'],
    ]]],
    faq: [
      ['Is there an app blocker for iPhone without a subscription?', 'Focus Lock is one: it’s free with 3 sessions of app blocking, and Focus Lock Pro is a one-time purchase that unlocks unlimited blocking and every ambient sound. It works with Family Sharing.'],
      ['Does Focus Lock keep blocking apps when it’s closed?', 'Yes. Blocking, breaks and reminders carry on even when Focus Lock isn’t open.'],
      ['Can I keep some apps unblocked?', 'Yes. Block everything with one tap and keep the apps you need on an allowed list, or pick exactly which apps and categories to block.'],
      ['Is Focus Lock a Pomodoro timer?', 'Yes. You set the focus length, the break length and the number of sessions; your apps are blocked during focus and open again for breaks.'],
      ['Which devices does it work on?', 'iPhone, iPad and Mac.'],
    ],
  },
  {
    id: 'timerfit', appId: '6449913158', name: 'TimerFit', storeName: 'TimerFit - Workout Planner', path: '/apps/timerfit',
    icon: '/assets/images/apps/timerfit.png', os: 'iOS, iPadOS, watchOS', category: 'HealthApplication', languages: ['en'],
    store: 'https://apps.apple.com/app/timerfit-workout-planner/id6449913158',
    shots: [1, 2, 3, 4, 5].map(i => `/assets/images/apps/timerfit/shot${i}.jpg`),
    nav: [['Support', '/apps/timerfit/support'], ['Privacy', '/apps/timerfit/privacy'], ['Terms', '/apps/timerfit/terms']],
    title: 'TimerFit – Free HIIT and interval workout timer for iPhone and Apple Watch',
    description: 'A free interval timer for HIIT, circuits and strength workouts. Build a workout in seconds; TimerFit counts every set, rest and round, with 3-2-1 beeps, Lock Screen countdown and an Apple Watch app. No account, no ads.',
    summary: 'A free HIIT and interval workout timer for iPhone and Apple Watch: build workouts of exercises, rests and rounds, with 3-2-1 beeps and vibration, a Lock Screen countdown and wrist control. No account, no ads.',
    h1: 'TimerFit: a free interval timer for HIIT and circuits',
    lead: 'Build your workout in seconds, then let TimerFit count every set, rest and round for you, on your iPhone and your Apple Watch.',
    sections: [
      ['Build your workout', [
        ['Exercises, rests and rounds', 'Add exercises and rests, set the time for each and choose the rounds.'],
        ['Sets, reps and weight', 'Sets, reps, weight, rest between sets and notes for every exercise.'],
        ['Ready-made sessions', 'Save your favourite workouts, or start from full-body, upper-body, lower-body and abs sessions.'],
      ]],
      ['Train without looking', [
        ['A big countdown ring', 'Blue for work and orange for rest.'],
        ['Beeps and vibration', '3-2-1 beeps and vibration before every change, even with the ring switch on silent, while your music keeps playing.'],
        ['On the Lock Screen', 'See the current exercise and time left on the Lock Screen and in the Dynamic Island.'],
      ]],
      ['Apple Watch', [
        ['Run it from your wrist', 'Start any workout on the Watch with haptic cues. Your saved workouts sync from your iPhone.'],
        ['Control your iPhone workout', 'Pause, skip or end the workout running on your iPhone from the Watch.'],
      ]],
    ],
    faq: [
      ['Is there a free HIIT timer app for iPhone and Apple Watch?', 'TimerFit is a free interval timer for iPhone with an Apple Watch app. It has no account and no ads.'],
      ['Can I make a Tabata or EMOM workout in TimerFit?', 'Yes. You set the work and rest time for each step and the number of rounds, so you can build intervals like Tabata (20 seconds on, 10 off, 8 rounds) or a round every minute.'],
      ['Does TimerFit beep when my iPhone is on silent?', 'It gives 3-2-1 beeps and vibration before every change, even with the ring switch on silent, and your music keeps playing.'],
      ['Does TimerFit save workouts to Apple Health?', 'No. TimerFit doesn’t record workouts in Health, so it never gets in the way of the apps you already use to track them.'],
    ],
    docs: [{
      file: 'support', title: 'TimerFit – Support', description: 'Help with TimerFit, the interval workout timer for iPhone and Apple Watch, and how to get in touch.',
      h1: 'Support', updated: '29 December 2026',
      body: `            <h2>Contact</h2>
            <p>Questions, problems or ideas: email <a href="mailto:konstantinos.meletiou@gmail.com">konstantinos.meletiou@gmail.com</a>. Please include your iPhone model, your iOS version and, for Watch questions, your watchOS version.</p>
            <h2>Building a workout</h2>
            <p>Add exercises and rests, set the time for each and choose the number of rounds. Every exercise can also have sets, reps, weight, rest between sets and notes. Save it to find it again, or start from one of the ready-made sessions.</p>
            <h2>Sound and vibration</h2>
            <p>TimerFit gives 3-2-1 beeps and vibration before every change, even with the ring switch on silent, and your music keeps playing. If you hear nothing, check the volume buttons while a workout is running.</p>
            <h2>Apple Watch</h2>
            <p>Your saved workouts sync from your iPhone to the TimerFit app on your Watch. You can run a workout on the Watch itself, or follow and control the one running on your iPhone: pause, skip or end it.</p>
            <h2>Apple Health</h2>
            <p>TimerFit doesn’t write workouts to Health, so it never doubles what your other fitness apps record.</p>
            <h2>Privacy</h2>
            <p>No account and no ads. Read the <a href="/apps/timerfit/privacy">privacy policy</a>.</p>`,
    }],
  },
  {
    id: 'keylet', appId: '6761737275', name: 'Keylet', storeName: 'Keylet: Notes for Loved Ones', path: '/apps/keylet',
    icon: '/assets/images/apps/keylet/icon.png', os: 'iOS, iPadOS', category: 'UtilitiesApplication', languages: ['en', 'el', 'de', 'es', 'fr', 'it', 'pt', 'nl', 'ja'],
    store: 'https://apps.apple.com/app/keylet-notes-for-loved-ones/id6761737275',
    shots: [1, 2, 3, 4].map(i => `/assets/images/apps/keylet/shot${i}.jpg`),
    nav: [['Support', 'https://kairos-vault-app.web.app/support.html'], ['Privacy', 'https://kairos-vault-app.web.app/privacy-policy.html']],
    title: 'Keylet – Encrypted notes for your loved ones, released only if you stop checking in',
    description: 'Leave passwords, instructions and letters for the people you love. Keylet keeps them end-to-end encrypted and releases each note to the people you chose only if you stop checking in. A private dead man’s switch for iPhone.',
    summary: 'A private “dead man’s switch” for iPhone: write end-to-end encrypted notes (passwords, instructions, letters), choose who receives each one, and Keylet releases them only if you stop checking in. No ads, no tracking; in 9 languages.',
    h1: 'Keylet: a spare key for the people you love',
    lead: 'Write private, end-to-end encrypted notes and choose who should receive each one. They stay sealed while you’re fine, and are released to the people you chose only if you stop checking in.',
    sections: [
      ['How it works', [
        ['1. Write a note and pick who it’s for', 'Your partner gets the bank note, your business partner gets the server note.'],
        ['2. Invite your people', 'With a private code, QR or email. They install Keylet and accept, so they’re ready if it’s ever needed.'],
        ['3. Check in now and then', 'One tap, on a schedule you choose, from every week to every year.'],
        ['4. Only then, a release', 'Miss a check-in and you get reminders, then a grace period with daily warnings. Only after that are your notes released.'],
      ]],
      ['Private by design', [
        ['Encrypted on your iPhone', 'Every note is encrypted before it’s uploaded. Your keys stay on your devices, backed up only to your own iCloud Keychain, so nobody else can read your notes.'],
        ['Only the right people', 'Each note can be opened only by you and, after a release, by the recipients you assigned to it.'],
        ['No ads, no tracking', 'No ads, no tracking and no analytics.'],
      ]],
    ],
    faq: [
      ['How can I leave my passwords to my family if something happens to me?', 'Keylet lets you write encrypted notes with passwords, account details and instructions, and choose who receives each one. The notes stay sealed while you keep checking in, and are released to those people only if you stop.'],
      ['What happens if I miss a check-in?', 'You get reminders by notification and email, then a grace period with daily warnings. Only after that are your notes released, and checking in at any time cancels a release.'],
      ['Can anyone else read my Keylet notes?', 'No. Notes are end-to-end encrypted on your iPhone before upload, and your keys stay on your devices. Each note can be opened only by you and, after a release, by the recipients you chose.'],
      ['Do the people I choose need the app?', 'Yes. You invite them with a private code, QR or email; they install Keylet and accept, so they’re ready if it’s ever needed.'],
      ['Can I try it without releasing anything?', 'Yes. Test Mode lets you try the whole journey safely, or you can send your people a harmless test note.'],
    ],
  },
];

/** Apps with their own site or generator: listed in llms.txt only. */
export const LISTED = [
  { name: 'Game Night: Imposter & Mafia (Βραδιά Παρέας)', url: 'https://kmeletiou.me/apps/game-night/en/party-games-app', llms: 'https://kmeletiou.me/apps/game-night/llms.txt',
    summary: 'A free iPhone app with 12 party games on one phone (Mafia/Palermo with a spoken narrator, Imposter, Truth or Dare, Charades, Who Am I? and more), in English and Greek, with no ads.' },
  { name: 'HapticSync - Vibration Studio', url: 'https://kmeletiou.me/apps/hapticsync',
    summary: 'A haptics studio for app and game developers on iPhone, iPad and Mac: draw vibrations on a timeline, feel them on iPhone, generate them from audio, video or Lottie, and export .ahap files for Core Haptics or Kotlin/JSON for Android VibrationEffect. Also at https://hapticsync.gr.' },
  { name: 'Plouf: Learn Greek for Kids (Πλουφ)', url: 'https://ploufkids.gr',
    summary: 'Six calm games in Greek for children aged 2–5 (coloring, sorting, counting, shapes, puzzles and mazes) with spoken Greek guidance and no reading needed. Free, no ads, no in-app purchases, works offline.' },
];
