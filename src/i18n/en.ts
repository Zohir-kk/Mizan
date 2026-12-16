import type { Messages } from "@/i18n/types";

export const enMessages: Messages = {
  locale: "en",
  skipToWorkspace: "Skip to workspace",
  navbar: {
    subtitle: "Your Algerian BAC & Lycée English writing coach",
    yearLabel: "Year",
    yearAriaLabel: "Study year",
    streamLabel: "Stream",
    streamAriaLabel: "Study stream",
    year3asLabel: "3AS (BAC)",
    pointsShort: "pts",
    darjaOnShort: "Darja: ON",
    darjaOffShort: "EN only",
    darjaLabel: "Darja",
    on: "ON",
    off: "OFF",
    darjaTitlePrefix: "Darja explanations",
    adminKeys: "Admin & Keys",
    adminShort: "Admin",
    adminTitle: "Open Admin Trial Keys Dashboard",
    logOff: "Log off",
    logOffTitle: "Log off admin mode",
    logOffSuccess: "Logged off admin mode.",
    logOffError: "Could not log off admin mode.",
    switchLangLabel: "عربي",
    switchLangTitle: "Switch interface to Arabic (التبديل إلى العربية)",
  },
  branches: {
    SCI_TECH: {
      label: "Scientific & Technical",
      firstYearLabel: "Common Core Sciences (TC Sciences)",
    },
    GESTION: {
      label: "Management & Economics",
    },
    LETTRES_PHILO: {
      label: "Literature & Philosophy",
      firstYearLabel: "Common Core Letters (TC Lettres)",
    },
    LANGUES: {
      label: "Foreign Languages",
    },
  },
  theme: {
    toggleTitle: "Toggle light/dark theme",
    switchToDark: "Switch to dark theme",
    switchToLight: "Switch to light theme",
  },
  tutorial: {
    openAriaLabel: "Open quick tutorial",
    openTitle: "How Ktabti works",
    closeAriaLabel: "Close tutorial",
    quickGuidePrefix: "Quick Guide",
    stepsAriaLabel: "Tutorial steps",
    skip: "Skip",
    back: "Back",
    next: "Next",
    trySample: "Try a Sample Essay",
    startWriting: "Start Writing",
    steps: [
      {
        title: "Pick Your Year & Stream",
        badge: "Step 1 of 4",
        english:
          "Select your Lycée level (1AS, 2AS, or 3AS BAC) and stream at the top. Ktabti automatically adjusts the official /5 or /6 grading rubric and target word count for your exam.",
        darja:
          "خير العام تاعك (1AS، 2AS ولا 3AS الباك) والشعبة من الفوق، باش Ktabti يصححلك على حساب سلم التنقيط الرسمي (5/ ولا 6/).",
      },
      {
        title: "Exam Topic (Optional)",
        badge: "Step 2 of 4",
        english:
          'Pick a curriculum prompt under "1. Exam Topic", paste or scan your exam paper, or skip this step completely to get general corrections based on your essay.',
        darja:
          "تقدر تخير موضوع، تلصق ولا تصور ورقة الاختبار، ولا تفوت هاد المرحلة وتكتب مقالتك مباشرة وKtabti يصححلك على حسب واش فهم من النص.",
      },
      {
        title: "Type or Snap a Copybook Photo",
        badge: "Step 3 of 4",
        english:
          'Write your draft directly in the editor, tap "Scan Photo" on mobile to photograph your handwritten copybook, or paste a screenshot with Ctrl+V on PC.',
        darja:
          "اكتب المقالة تاعك مباشرة، ولا صور الورقة تاع الكراس بالهاتف (Scan Photo) ولا دير Paste لصورة في البيسي.",
      },
      {
        title: "Apply Upgrades & Raise Your Mark",
        badge: "Step 4 of 4",
        english:
          'After grading, tap colored highlights to apply or ignore level-appropriate upgrades, insert helpful linkers, and tap "Re-evaluate Draft" to watch your score climb.',
        darja:
          "كي يخرجلك التصحيح، اضغط على الكلمات الملونة باش تشوف الشرح بالدارجة وتبدلهم بضغطة وحدة، ومن بعد عاود التصحيح وشوف النقطة تطلع!",
      },
    ],
  },
  trial: {
    buttonLabel: "Trial Key",
    activePrefix: "Trial",
    unlimited: "Unlimited",
    logOff: "Log off",
    logOffTitle: "Log off trial",
    activeTitle: "Active Student Trial",
    activateTitle: "Activate Your Trial Key",
    activeSubtitle: "Your trial key is linked to your email.",
    activateSubtitle:
      "Enter your trial key and email to unlock evaluations right away.",
    closeModalAria: "Close modal",
    keyLabel: "Key",
    emailLabel: "Email",
    remainingLabel: "Remaining",
    evaluationsUnit: "evaluations",
    expiresLabel: "Expires",
    close: "Close",
    trialKeyInputLabel: "Trial Key",
    emailInputLabel: "Your Email Address",
    cancel: "Cancel",
    activating: "Activating...",
    activate: "Activate Trial",
    activateError: "Could not activate trial key.",
    activateSuccess: "Trial activated and linked to your email!",
    networkError: "Network error while activating trial.",
    deactivateSuccess: "Trial deactivated on this browser.",
    deactivateError: "Could not deactivate trial.",
  },
  promptSelector: {
    heading: "1. Exam Topic",
    optional: "(Optional)",
    useCurriculumTopic: "Use Curriculum Topic",
    scanTopic: "Scan Topic",
    readingTopic: "Reading Topic...",
    scanTopicTitle: "Snap or upload a photo of your Written Expression exam topic",
    scanTopicAria: "Take or upload a photo of your exam topic",
    editCustomTopic: "Edit Custom Topic",
    pasteOwnTopic: "Paste Own Topic",
    selectPlaceholder:
      "Optional: pick a unit topic ({count} available) or paste / scan your own...",
    readingTopicStatus: "Reading exam topic from your photo...",
    customTopicBadge: "Your Custom Topic",
    targetPrefix: "Target",
    layoutTipPrefix: "Layout",
    showNotes: "Show Guided Notes",
    hideNotes: "Hide Guided Notes",
    cheatSheetHeading: "Quick Layout Cheat Sheet by Text Type",
    modalTitle: "Paste or Scan Your Exam Topic",
    modalSubtitle:
      "Type, paste (text or screenshot), or snap a photo of any Written Expression prompt.",
    closeModalAria: "Close modal",
    modalTextareaLabel: "Topic Instructions",
    scanTopicInsideLabel: "Scan Topic Photo",
    scanTopicInsideTitle: "Snap, upload, or Ctrl+V paste an exam topic image",
    scanTopicInsideAria:
      "Take or upload a photo of your exam topic inside the editor",
    modalPlaceholder:
      "e.g. Write an article of about 80 to 120 words explaining the role of youth in fighting corruption... (or paste/scan a photo)",
    cancel: "Cancel",
    useThisPrompt: "Use This Prompt",
  },
  layouts: {
    article: {
      label: "Newspaper / Magazine Article",
      structure:
        "Catchy title/headline + Introduction (hook + thesis) + Body paragraphs (arguments/facts) + Conclusion (summary/call to action).",
    },
    essay: {
      label: "Composition / Essay",
      structure:
        "Title (optional) + Introduction + 2–3 Body paragraphs (using link words like First, Moreover, However) + Conclusion.",
    },
    speech: {
      label: "Public Speech",
      structure:
        "Greeting (Ladies and gentlemen, / Dear classmates,) + Introduction (purpose) + Persuasive body (using we/us) + Closing (Thank you for your attention.).",
    },
    formal_letter: {
      label: "Formal Letter",
      structure:
        "Sender/Recipient details + Dear Sir/Madam, + Purpose + Details + Closing (Yours faithfully / Yours sincerely).",
    },
    charter_guide: {
      label: "Charter / Guide",
      structure:
        "Title + Short introductory sentence + Bulleted/numbered list using modals (must, mustn't, should, have to).",
    },
    informal_letter: {
      label: "Informal Email / Advice Letter",
      structure:
        "Greeting (Dear [Name],) + Friendly opening + Main news or advice paragraphs + Warm closing (Best wishes, / Write back soon,).",
    },
    report: {
      label: "Survey / Scientific / Company Report",
      structure:
        "Clear Title + Objective/Aim (or Survey Scope) + Findings / Materials & Procedure + Conclusion / Recommendations.",
    },
    narrative: {
      label: "Narrative Story / Book & Film Review",
      structure:
        "Title + Setting & Characters (Past Simple & Past Continuous for stories) + Key Events / Plot + Moral or Recommendation.",
    },
  },
  photoUpload: {
    defaultLabel: "Scan Photo",
    defaultLoadingLabel: "Reading Image...",
    defaultTitle: "Snap, upload, or paste (Ctrl+V) a photo of your essay",
    defaultAriaLabel: "Upload photo of handwritten essay",
    invalidImageType: "Please use an image file (JPG, PNG, or WebP).",
    decodeError:
      "Could not decode this image file. Please try a JPG or PNG photo.",
    uploadFailed:
      "Photo upload failed (HTTP {status}). Check server logs for details.",
    networkError:
      "Could not reach /api/transcribe. Make sure the Next.js server is running and retry.",
    essaySuccess:
      "Image transcribed! Review the text for any misreads, then click Evaluate.",
    essayUnreadable:
      "Could not read an English essay from this image. Try better lighting or a closer shot.",
    topicSuccess:
      "Topic scanned! Review the prompt text and trim if needed before writing.",
    topicUnreadable:
      "Could not read an English exam topic from this image. Try better lighting or a closer shot.",
  },
  writingCanvas: {
    viewModeAria: "Editor view mode",
    writeEditTab: "Write / Edit",
    highlightsTab: "Highlights",
    loadSample: "Load Sample",
    loadSampleForTopicTitle: "Load a sample student draft for this topic",
    loadSampleCycleTitle:
      "Load and cycle through sample exam topics & drafts for your stream",
    clear: "Clear",
    clearAria: "Clear essay draft",
    readingHandwriting: "Reading handwriting or text from your photo...",
    editorLabel: "2. Write your essay or snap a photo of your copybook",
    pasteTip: "Tip: Paste screenshot with Ctrl+V",
    placeholder:
      "Start typing your Written Expression here, upload a photo of your page, or paste (Ctrl+V) an image...",
    wordSingular: "word",
    wordPlural: "words",
    targetRange: "Target {min}–{max}",
    sentenceSingular: "sentence",
    sentencePlural: "sentences",
    stopGrading: "Stop Grading",
    evaluateEssay: "Evaluate Essay",
    reevaluateDraft: "Re-evaluate Draft",
  },
  interactiveText: {
    legendPrefix: "Tap highlighted text to view suggestions:",
    suggestionAria: "{label} suggestion: {phrase}",
    issueLabels: {
      basic_vocab: "Vocabulary",
      grammar: "Grammar",
      coherence: "Coherence",
      spelling: "Spelling",
      punctuation: "Punctuation",
    },
  },
  emptyState: {
    title: "Ready to Check Your Essay",
    subtitle:
      "Get an official {year} rubric grade, clear fixes, and friendly Darja coach notes in 3 easy steps:",
    step1Title: "Exam Topic",
    step1Rest: "(optional — or jump straight to step 2)",
    step2Before: "Write your draft or tap",
    step2Strong: "Scan Photo",
    step2After: "",
    step3Before: "Tap",
    step3Strong: "Evaluate Essay",
    step3After: "for your score & tips",
  },
  scorecard: {
    title: "Official Rubric Scorecard",
    grading: "Grading...",
    streamChangedBadge: "Stream changed — Re-evaluate",
    estimatedScore: "Your Estimated Score",
    appliedFixSingularPrompt: "1 upgrade applied — update your score!",
    appliedFixesPluralPrompt: "{count} upgrades applied — update your score!",
    editedDraftPrompt: "You edited your draft — tap to update your score.",
    updateScore: "Update Score",
    criteria: {
      relevance: "Relevance & Format",
      coherence: "Coherence & Linkers",
      language: "Language & Grammar",
      vocabulary: "Vocabulary & Lexis",
    },
    strengthLabel: "What works well:",
    primaryFocusLabel: "Main thing to improve:",
    darjaNoteLabel: "نصيحة الأستاذ (بالدارجة):",
  },
  upgradeCard: {
    ignoredBadge: "Ignored",
    restore: "Restore",
    applied: "Applied",
    ignore: "Ignore",
    ignoreAria: "Ignore suggestion for {phrase}",
    originalLabel: "Original:",
    tapToApply: "Tap an upgrade to apply",
    editedManually: "Edited manually — tap to copy",
    apply: "Apply",
    copied: "Copied replacement to clipboard.",
    copyFailed: "Could not copy replacement.",
  },
  feedbackList: {
    suggestedUpgradesTitle: "Suggested Upgrades ({count})",
    progressSummary: "{resolved}/{total} applied{ignoredSuffix}",
    ignoredSuffix: " · {ignored} ignored",
    noMajorMistakesTitle: "Great job! No major mistakes spotted.",
    noMajorMistakesBody:
      "Your grammar, linkers, and vocabulary match your stream well.",
  },
  linkersBank: {
    title: "Helpful Linkers (Coherence Boost)",
    subtitle: "Tap to insert or copy",
    insertTitle: 'Insert "{linker}" into draft',
    copyTitle: "Copy",
    copyAria: "Copy linker {linker}",
    copiedToast: 'Copied "{linker}"',
    copyErrorToast: "Could not copy to clipboard.",
  },
  coachToasts: {
    incompleteEvaluation:
      "Evaluation response was incomplete. Please try again.",
    evaluationReady: "Evaluation ready! Review your upgrades.",
    dailyLimitReached:
      "Daily evaluation limit reached (10/day). Please try again tomorrow.",
    evaluationErrorFallback: "Could not evaluate your essay.",
    minCharsError: "Write at least a few sentences (30+ characters) first.",
    phraseNotFound:
      "Could not locate that exact phrase—it may have already been edited.",
    upgradeApplied: "Upgrade applied to your draft!",
    suggestionIgnored: "Suggestion ignored.",
    linkerInserted: 'Inserted "{linker}" into your draft',
    sampleLoaded: 'Loaded sample: "{title}". Tap Evaluate Essay to test grading.',
  },
  userFeedback: {
    navButtonLabel: "Send Feedback",
    navButtonTitle: "Send feedback or report an issue to the teacher",
    footerPrompt: "Have a suggestion, bug report, or feedback for your teacher?",
    footerButton: "Send Feedback",
    modalTitle: "Share Your Feedback",
    modalSubtitle:
      "Tell your teacher what you like, report a bug, or suggest new features or exam topics.",
    closeModalAria: "Close feedback modal",
    ratingLabel: "How helpful is Ktabti?",
    ratingOptional: "(Optional)",
    starAria: "Rate {star} out of 5 stars",
    categoryLabel: "Type",
    categories: {
      suggestion: "Suggestion",
      bug: "Bug",
      praise: "Like it",
      other: "Other",
    },
    messageLabel: "Your Message",
    messagePlaceholder:
      "Write your suggestion, question, or issue here (Arabic, Darja, French, or English)...",
    nameLabel: "Name",
    namePlaceholder: "e.g. Amine",
    contactLabel: "Email",
    contactPlaceholder: "name@example.com — to receive our reply",
    optionalHint: "(Optional)",
    signedInReplyNote:
      "Signed in as {email} — replies go to your email and appear in My Replies.",
    visitorEmailHint:
      "Enter your email above if you'd like to receive the teacher's reply in your inbox.",
    tabSend: "Send Feedback",
    tabMyReplies: "My Replies",
    noRepliesYet: "You haven't sent any feedback from this account yet.",
    waitingReply: "Waiting for teacher's reply",
    teacherReplyLabel: "Teacher's reply",
    studentReplyLabel: "You",
    replyButton: "Reply",
    replyPlaceholder: "Write your reply to the teacher...",
    sendReply: "Send Reply",
    sendingReply: "Sending...",
    replySuccessToast: "Your reply has been sent to the teacher.",
    replyErrorToast: "Could not send reply. Please try again.",
    replyMinLengthHint: "Please write at least 2 characters.",
    newReplyBadge: "New",
    unreadRepliesAria: "{count} unread replies",
    cancel: "Cancel",
    submit: "Send Feedback",
    submitting: "Sending...",
    successToast: "Thank you! Your feedback has been sent to the teacher.",
    errorToast: "Could not send feedback. Please try again.",
    networkErrorToast: "Network error while sending feedback.",
    minLengthHint: "Please write at least 5 characters.",
  },
};
