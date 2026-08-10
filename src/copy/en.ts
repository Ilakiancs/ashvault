/**
 * Every user-visible string in the app.
 *
 * Rules (docs/CLAUDE.md):
 * - Complete, parameterized messages — never assemble sentences from fragments.
 *   Sinhala/Tamil word order differs, so V2 localization must be a translation
 *   pass over this file, not a rewrite of the components.
 * - Sentence case. No emojis. No exclamation marks.
 * - No streak or failure language ("broke", "failed", "ruined").
 */

export const copy = {
  tabs: {
    home: 'Home',
    history: 'History',
    settings: 'Settings',
  },

  burn: {
    /** Label above the hero number. */
    sinceLabel: (year: string) => `Money burned since ${year}`,
    sinceLabelUnknown: 'Money burned so far',
    ratePerDay: (amount: string) => `Burning ${amount} / day`,
    thisMonth: (amount: string) => `${amount} this month`,
    thisMonthLabel: 'Burned this month',
    combinedTotal: (amount: string) => `${amount} across all habits`,
    /** Spoken to screen readers in place of the raw hero digits. */
    heroAccessibility: (amount: string, year: string) =>
      `${amount} burned since ${year}`,
    translationsLabel: 'That is roughly',
    /** Shown when a fresh profile has burned nothing at all yet. */
    emptyTitle: 'Nothing burned yet',
    emptyDetail: 'Log your first one and your number starts here.',
  },

  log: {
    /** Primary action. Price is the current unit price. */
    button: (price: string) => `I smoked one — ${price}`,
    buttonDrink: (price: string) => `I had one — ${price}`,
    confirmed: (price: string) => `Logged · ${price}`,
    multiple: (count: number, price: string) => `Log ${count} — ${price}`,
    undo: 'Undo',
    undone: 'Removed from your log',
    /** Snackbar line after a single log. */
    loggedOne: (price: string) => `Logged one · ${price}`,
    /** Snackbar line after logging several at once. */
    loggedMany: (count: number, total: string) => `Logged ${count} · ${total}`,
    /** Long-press sheet. */
    multiTitle: 'How many?',
    multiHint: 'Long-press the log button any time to add several at once.',
  },

  taper: {
    empty: 'Create a taper plan',
    emptyTitle: 'Start getting it back',
    emptyDetail: 'Step your daily amount down gradually, at your own pace.',
    weekOf: (week: number, total: number) => `Week ${week} of ${total}`,
    remainingToday: (left: number, allowance: number) =>
      `${left} of ${allowance} left today`,
    over: (count: number) => `${count} over today`,
    nextStepDown: (date: string, amount: number) =>
      `Next step down on ${date}, to ${amount} a day`,
    adjustOffer: 'Your recent average is above the plan. Adjust it to fit?',
    adjustAction: 'Adjust plan',
    minLength: 'Minimum plan length is 2 weeks',
    maxLength: 'Maximum plan length is 26 weeks',
    /** Plan creation screen. */
    createTitle: 'How long do you want to take?',
    createHint: 'Your daily amount steps down once a week until it reaches zero.',
    weeksLabel: (weeks: number) => `${weeks} weeks`,
    startingAt: (units: number) => `Starting at ${units} a day`,
    targetLabel: (date: string) => `Zero by ${date}`,
    createAction: 'Start the plan',
    /** Today card on the burn screen. */
    todayTitle: 'Today',
    allowanceToday: (allowance: number) => `${allowance} allowed today`,
    noneLeft: 'None left today',
    endPlan: 'End plan',
  },

  recovered: {
    label: 'Recovered so far',
    amount: (amount: string) => `+ ${amount}`,
    onBaseline: 'On baseline',
  },

  translations: {
    /** e.g. "2.4 months of Colombo rent" */
    quantity: (count: string, label: string) => `${count} ${label}`,
  },

  history: {
    title: 'History',
    empty: 'Nothing logged yet. Your days will appear here.',
    dayUnits: (units: number) => `${units} logged`,
    underAllowance: (count: number) => `${count} under`,
    overAllowance: (count: number) => `${count} over`,
    /** A day within a plan where the user logged nothing at all. */
    noneLogged: 'None',
    onAllowance: 'On target',
    /** Month header summary: total burned that month. */
    monthTotal: (amount: string) => `${amount} burned`,
    /** Today's row is labelled rather than dated. */
    today: 'Today',
    yesterday: 'Yesterday',
    /** Units column, kept short since the row is dense. */
    units: (n: number) => `${n}`,
    unitsLabel: 'logged',
    /** A clear day, when a plan is active — worth naming as an achievement. */
    clearDay: 'Nothing logged',
  },

  settings: {
    title: 'Settings',
    profiles: 'Habits',
    plan: 'Taper plan',
    translationValues: 'What things cost',
    currency: 'Currency',
    currencyLocked: 'LKR only for now',
    about: 'About',
    exportData: 'Export my data',
    deleteAll: 'Delete all data',
    deleteAllConfirm:
      'This removes every habit, log and plan from this device. It cannot be undone.',
    /** Summary line under a habit row: price and baseline. */
    profileSummary: (price: string, perDay: number) => `${price} each · ${perDay} a day`,
    editProfile: 'Edit habit',
    addProfile: 'Track another habit',
    priceLabel: 'Price per unit',
    baselineLabel: 'Usual amount per day',
    /**
     * Editing the price must never rewrite history — each log row keeps the
     * price it was recorded at, so the past total stays true.
     */
    priceChangeNote: 'Changing this affects future logs only. Past logs keep the price you paid then.',
    saved: 'Saved',
    data: 'Your data',
    exportDetail: 'Everything on this device, as a JSON file you can keep.',
    deleteAllDetail: 'Removes every habit, log and plan from this device.',
    deleteConfirmAction: 'Delete everything',
    exportFailed: 'Could not export right now. Try again.',
    /** Plan section. */
    activePlan: (weeks: number) => `Taper plan · ${weeks} weeks`,
    noPlan: 'No taper plan yet',
    endPlanConfirm: 'End this plan? Your logs and history stay.',
    endPlanAction: 'End plan',
    /** Translation value editing. */
    translationValuesDetail: 'What these cost where you live. Change any that look wrong.',
    resetValue: 'Reset',
    editedBadge: 'Edited',
  },

  onboarding: {
    /**
     * Intro (S0 step 2). The privacy line is a conversion feature for this
     * subject matter, not boilerplate — it is always present.
     */
    introHeadline: 'See what smoking has really cost you',
    introSubline:
      'Answer 3 quick questions. Everything stays on your phone — no account, no sign-up.',
    introAction: 'Show me',

    substanceTitle: 'What do you want to track?',
    substanceCigarette: 'Cigarettes',
    substanceAlcohol: 'Alcohol',
    substanceBoth: 'Both',
    /** Shown while answering the second substance in the "Both" path. */
    substanceStepOf: (current: number, total: number) =>
      `Habit ${current} of ${total}`,
    productTitle: 'What do you usually buy?',
    productCustom: 'Something else',
    customPriceLabel: 'Price per unit',
    customPricePlaceholder: 'Rupees, e.g. 100',
    customPriceInvalid: 'Enter a price above zero',
    baselineTitleCigarette: 'How many per day, honestly?',
    baselineTitleAlcohol: 'How many drinks per day, honestly?',
    baselineUnitCigarette: 'a day',
    baselineUnitAlcohol: 'drinks a day',
    baselineHint: 'A rough average is fine. You can change this later.',
    startDateTitle: 'When did you start?',
    startDateSkipMonth: 'I only remember the year',
    startDateHint: 'Roughly is fine.',
    startYearLabel: 'Year',
    startMonthLabel: 'Month',
    startDateMissing: 'Choose the year you started',
    substanceHint: 'You can add the other one later.',
    /** Why Next is unavailable — must not repeat the hint below it. */
    substanceMissing: 'Choose what you want to track',
    productHint: 'Prices are what you pay per unit today.',
    next: 'Next',
    back: 'Back',
    done: 'See my number',
  },

  /** The reveal (S0 step 4) — the payoff the whole flow exists to deliver. */
  reveal: {
    label: (year: string) => `Since ${year}, you've burned`,
    labelUnknown: "You've burned",
    stillBurning: (amount: string) =>
      `And it's still burning — about ${amount} every day.`,
    /** Per-substance breakdown, shown only when tracking more than one habit. */
    breakdownRow: (label: string, amount: string) => `${label} · ${amount}`,
    /** The fork. Never force the plan. */
    primaryAction: 'Get it back',
    ghostAction: 'Just track for now',
  },

  /** First-launch tooltips (S0 step 6). Max two, both dismissable. */
  tooltips: {
    logButton: 'Tap here every time you smoke one.',
    liveNumber: 'This keeps counting while you are away.',
    dismiss: 'Got it',
  },

  share: {
    /** Entry point on the burn screen. */
    action: 'Share my number',
    title: 'Share',
    formatStory: 'Story',
    formatSquare: 'Square',
    exportAction: 'Share',
    failed: 'Could not create the image. Try again.',
    /** Wordmark on the card itself. */
    appName: 'Burn',
    handle: 'burn.app',
  },

  common: {
    cancel: 'Cancel',
    save: 'Save',
    loading: 'Loading',
  },
} as const;
