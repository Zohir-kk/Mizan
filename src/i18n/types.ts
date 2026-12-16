import type { TextLayoutType } from "@/data/prompts";
import type { IssueType, StudyBranch, StudyYear } from "@/schemas/evaluation";

export type Locale = "en" | "ar";

export interface TutorialStepCopy {
  title: string;
  badge: string;
  english: string;
  darja: string;
}

export interface Messages {
  locale: Locale;
  skipToWorkspace: string;
  navbar: {
    subtitle: string;
    yearLabel: string;
    yearAriaLabel: string;
    streamLabel: string;
    streamAriaLabel: string;
    year3asLabel: string;
    pointsShort: string;
    darjaOnShort: string;
    darjaOffShort: string;
    darjaLabel: string;
    on: string;
    off: string;
    darjaTitlePrefix: string;
    adminKeys: string;
    adminShort: string;
    adminTitle: string;
    logOff: string;
    logOffTitle: string;
    logOffSuccess: string;
    logOffError: string;
    switchLangLabel: string;
    switchLangTitle: string;
  };
  branches: Record<
    StudyBranch,
    {
      label: string;
      firstYearLabel?: string;
    }
  >;
  theme: {
    toggleTitle: string;
    switchToDark: string;
    switchToLight: string;
  };
  tutorial: {
    openAriaLabel: string;
    openTitle: string;
    closeAriaLabel: string;
    quickGuidePrefix: string;
    stepsAriaLabel: string;
    skip: string;
    back: string;
    next: string;
    trySample: string;
    startWriting: string;
    steps: TutorialStepCopy[];
  };
  trial: {
    buttonLabel: string;
    activePrefix: string;
    unlimited: string;
    logOff: string;
    logOffTitle: string;
    activeTitle: string;
    activateTitle: string;
    activeSubtitle: string;
    activateSubtitle: string;
    closeModalAria: string;
    keyLabel: string;
    emailLabel: string;
    remainingLabel: string;
    evaluationsUnit: string;
    expiresLabel: string;
    close: string;
    trialKeyInputLabel: string;
    emailInputLabel: string;
    cancel: string;
    activating: string;
    activate: string;
    activateError: string;
    activateSuccess: string;
    networkError: string;
    deactivateSuccess: string;
    deactivateError: string;
  };
  promptSelector: {
    heading: string;
    optional: string;
    useCurriculumTopic: string;
    scanTopic: string;
    readingTopic: string;
    scanTopicTitle: string;
    scanTopicAria: string;
    editCustomTopic: string;
    pasteOwnTopic: string;
    selectPlaceholder: string;
    readingTopicStatus: string;
    customTopicBadge: string;
    targetPrefix: string;
    layoutTipPrefix: string;
    showNotes: string;
    hideNotes: string;
    cheatSheetHeading: string;
    modalTitle: string;
    modalSubtitle: string;
    closeModalAria: string;
    modalTextareaLabel: string;
    scanTopicInsideLabel: string;
    scanTopicInsideTitle: string;
    scanTopicInsideAria: string;
    modalPlaceholder: string;
    cancel: string;
    useThisPrompt: string;
  };
  layouts: Record<TextLayoutType, { label: string; structure: string }>;
  photoUpload: {
    defaultLabel: string;
    defaultLoadingLabel: string;
    defaultTitle: string;
    defaultAriaLabel: string;
    invalidImageType: string;
    decodeError: string;
    uploadFailed: string;
    networkError: string;
    essaySuccess: string;
    essayUnreadable: string;
    topicSuccess: string;
    topicUnreadable: string;
  };
  writingCanvas: {
    viewModeAria: string;
    writeEditTab: string;
    highlightsTab: string;
    loadSample: string;
    loadSampleForTopicTitle: string;
    loadSampleCycleTitle: string;
    clear: string;
    clearAria: string;
    readingHandwriting: string;
    editorLabel: string;
    pasteTip: string;
    placeholder: string;
    wordSingular: string;
    wordPlural: string;
    targetRange: string;
    sentenceSingular: string;
    sentencePlural: string;
    stopGrading: string;
    evaluateEssay: string;
    reevaluateDraft: string;
  };
  interactiveText: {
    legendPrefix: string;
    suggestionAria: string;
    issueLabels: Record<IssueType, string>;
  };
  emptyState: {
    title: string;
    subtitle: string;
    step1Title: string;
    step1Rest: string;
    step2Before: string;
    step2Strong: string;
    step2After: string;
    step3Before: string;
    step3Strong: string;
    step3After: string;
  };
  scorecard: {
    title: string;
    grading: string;
    streamChangedBadge: string;
    estimatedScore: string;
    appliedFixSingularPrompt: string;
    appliedFixesPluralPrompt: string;
    editedDraftPrompt: string;
    updateScore: string;
    criteria: {
      relevance: string;
      coherence: string;
      language: string;
      vocabulary: string;
    };
    strengthLabel: string;
    primaryFocusLabel: string;
    darjaNoteLabel: string;
  };
  upgradeCard: {
    ignoredBadge: string;
    restore: string;
    applied: string;
    ignore: string;
    ignoreAria: string;
    originalLabel: string;
    tapToApply: string;
    editedManually: string;
    apply: string;
    copied: string;
    copyFailed: string;
  };
  feedbackList: {
    suggestedUpgradesTitle: string;
    progressSummary: string;
    ignoredSuffix: string;
    noMajorMistakesTitle: string;
    noMajorMistakesBody: string;
  };
  linkersBank: {
    title: string;
    subtitle: string;
    insertTitle: string;
    copyTitle: string;
    copyAria: string;
    copiedToast: string;
    copyErrorToast: string;
  };
  coachToasts: {
    incompleteEvaluation: string;
    evaluationReady: string;
    dailyLimitReached: string;
    evaluationErrorFallback: string;
    minCharsError: string;
    phraseNotFound: string;
    upgradeApplied: string;
    suggestionIgnored: string;
    linkerInserted: string;
    sampleLoaded: string;
  };
  userFeedback: {
    navButtonLabel: string;
    navButtonTitle: string;
    footerPrompt: string;
    footerButton: string;
    modalTitle: string;
    modalSubtitle: string;
    closeModalAria: string;
    ratingLabel: string;
    ratingOptional: string;
    starAria: string;
    categoryLabel: string;
    categories: {
      suggestion: string;
      bug: string;
      praise: string;
      other: string;
    };
    messageLabel: string;
    messagePlaceholder: string;
    nameLabel: string;
    namePlaceholder: string;
    contactLabel: string;
    contactPlaceholder: string;
    optionalHint: string;
    signedInReplyNote: string;
    visitorEmailHint: string;
    tabSend: string;
    tabMyReplies: string;
    noRepliesYet: string;
    waitingReply: string;
    teacherReplyLabel: string;
    studentReplyLabel: string;
    replyButton: string;
    replyPlaceholder: string;
    sendReply: string;
    sendingReply: string;
    replySuccessToast: string;
    replyErrorToast: string;
    replyMinLengthHint: string;
    newReplyBadge: string;
    unreadRepliesAria: string;
    cancel: string;
    submit: string;
    submitting: string;
    successToast: string;
    errorToast: string;
    networkErrorToast: string;
    minLengthHint: string;
  };
}
