const OPTION_KEYS = ["A", "B", "C", "D"];

const TECHNICAL_QUESTIONS = [
  {
    question_text: "What is the main benefit of writing modular code in {skill} projects?",
    options: ["It removes all runtime errors", "It improves maintainability and reuse", "It eliminates testing", "It guarantees faster internet"],
    correct_index: 1,
    explanation: "Modular code makes systems easier to maintain, test, and reuse."
  },
  {
    question_text: "Which practice most improves reliability before deploying a {skill} feature?",
    options: ["Skipping code review", "Adding automated tests", "Removing logging", "Deploying directly to production"],
    correct_index: 1,
    explanation: "Automated tests catch regressions and improve release confidence."
  },
  {
    question_text: "What is version control primarily used for?",
    options: ["Compressing images", "Tracking and collaborating on code changes", "Replacing databases", "Styling web pages"],
    correct_index: 1,
    explanation: "Version control tracks history and enables team collaboration."
  },
  {
    question_text: "Why is input validation important in {skill} applications?",
    options: ["It only improves design", "It prevents invalid and unsafe data", "It removes the need for APIs", "It replaces authentication"],
    correct_index: 1,
    explanation: "Validation protects data quality and helps prevent abuse."
  },
  {
    question_text: "What does a good API contract provide?",
    options: ["Unpredictable response formats", "Clear request/response expectations", "No error handling", "Hard-coded UI colors"],
    correct_index: 1,
    explanation: "A clear contract helps clients and servers integrate safely."
  },
  {
    question_text: "Which is the best reason to use environment variables?",
    options: ["To store source code", "To manage secrets and environment-specific config", "To replace documentation", "To increase bundle size"],
    correct_index: 1,
    explanation: "Environment variables keep config separate from source code."
  },
  {
    question_text: "What is the purpose of a staging environment?",
    options: ["It is always identical to local mockups only", "To test releases in production-like conditions", "To avoid QA testing", "To host static assets only"],
    correct_index: 1,
    explanation: "Staging reduces risk by validating behavior before production."
  },
  {
    question_text: "What is the best use of logging in backend or frontend debugging?",
    options: ["Log sensitive passwords", "Capture meaningful events and errors", "Log everything with no structure", "Disable logs completely"],
    correct_index: 1,
    explanation: "Structured, meaningful logs make troubleshooting practical."
  },
  {
    question_text: "Why should code reviews be part of delivery workflow?",
    options: ["They slow delivery for no reason", "They improve quality and share knowledge", "They replace all tests", "They remove need for planning"],
    correct_index: 1,
    explanation: "Reviews catch issues and improve team consistency."
  },
  {
    question_text: "What is the key goal of refactoring?",
    options: ["Add features quickly without checks", "Improve code structure without changing behavior", "Remove all comments automatically", "Replace architecture weekly"],
    correct_index: 1,
    explanation: "Refactoring enhances maintainability while preserving behavior."
  },
  {
    question_text: "Which approach is best for handling external API failures?",
    options: ["Assume APIs never fail", "Use retries, timeouts, and clear error responses", "Ignore all failures", "Crash the app immediately"],
    correct_index: 1,
    explanation: "Resilience patterns keep systems stable under failure."
  },
  {
    question_text: "What does idempotent API behavior mean?",
    options: ["Every request changes state", "Repeating the same request has the same effect", "Responses are always empty", "It only applies to CSS"],
    correct_index: 1,
    explanation: "Idempotency prevents accidental duplicate side effects."
  },
  {
    question_text: "Why are database indexes used?",
    options: ["To reduce table count", "To speed up query performance on selected fields", "To encrypt every row automatically", "To replace backups"],
    correct_index: 1,
    explanation: "Indexes improve query speed for targeted access paths."
  },
  {
    question_text: "What is the safest way to protect secrets in repositories?",
    options: ["Commit them in plain text", "Use secret managers or env vars and rotate keys", "Store in README", "Hide in frontend bundle"],
    correct_index: 1,
    explanation: "Secrets must be managed outside committed code."
  },
  {
    question_text: "What is the primary benefit of CI pipelines?",
    options: ["Skipping tests automatically", "Automating build/test checks on changes", "Removing need for branching", "Making apps offline only"],
    correct_index: 1,
    explanation: "CI enforces quality checks before integration."
  },
  {
    question_text: "What is a practical strategy to reduce large-risk deployments?",
    options: ["Deploy huge untested batches", "Use small incremental releases", "Disable observability", "Skip rollback planning"],
    correct_index: 1,
    explanation: "Small releases reduce blast radius and speed recovery."
  },
  {
    question_text: "Why is pagination useful for listing endpoints?",
    options: ["It makes responses larger", "It controls payload size and improves performance", "It removes sorting", "It disables filtering"],
    correct_index: 1,
    explanation: "Pagination keeps API responses efficient and scalable."
  },
  {
    question_text: "What does a health check endpoint help with?",
    options: ["Changing UI themes", "Monitoring service availability", "Encrypting browser cookies", "Generating random user IDs"],
    correct_index: 1,
    explanation: "Health checks support uptime monitoring and orchestration."
  },
  {
    question_text: "Which metric best reflects API reliability over time?",
    options: ["Number of CSS classes", "Error rate and latency trends", "Number of commits per day only", "Icon count in UI"],
    correct_index: 1,
    explanation: "Reliability is measured by stable success rates and latency."
  },
  {
    question_text: "What is a key principle of secure authentication design?",
    options: ["Use weak passwords by default", "Use strong password hashing and token validation", "Store session tokens in logs", "Disable account lockouts entirely"],
    correct_index: 1,
    explanation: "Strong hashing and token controls are core security requirements."
  },
  {
    question_text: "What does backward compatibility in APIs protect?",
    options: ["Only frontend colors", "Existing clients from breaking after updates", "Database storage limits", "Cloud provider billing"],
    correct_index: 1,
    explanation: "Backward compatibility avoids client breakage during evolution."
  },
  {
    question_text: "Why should error responses be standardized?",
    options: ["To make debugging harder", "To provide predictable handling for clients", "To remove all status codes", "To hide all failures"],
    correct_index: 1,
    explanation: "Consistent error formats simplify client and support workflows."
  },
  {
    question_text: "What is a practical use of feature flags?",
    options: ["Hard-coding every release", "Controlled rollout and fast disable of features", "Replacing authentication", "Preventing testing"],
    correct_index: 1,
    explanation: "Feature flags reduce release risk and allow phased rollout."
  },
  {
    question_text: "Why is documentation important for {skill} teams?",
    options: ["It slows onboarding only", "It clarifies usage, constraints, and maintenance", "It replaces source code", "It removes the need for comments and tests"],
    correct_index: 1,
    explanation: "Good docs improve onboarding and reduce implementation mistakes."
  },
  {
    question_text: "What is the most effective way to investigate production incidents?",
    options: ["Guess root cause immediately", "Use logs, metrics, traces, and timelines", "Disable alerts forever", "Rollback without investigation"],
    correct_index: 1,
    explanation: "Observability data enables evidence-based incident analysis."
  },
  {
    question_text: "Why should dependencies be updated regularly?",
    options: ["To increase vulnerabilities", "To receive security patches and fixes", "To remove version control", "To avoid changelogs"],
    correct_index: 1,
    explanation: "Dependency updates reduce security and stability risks."
  },
  {
    question_text: "What is the best reason to use database transactions?",
    options: ["To make operations non-atomic", "To keep related operations consistent", "To speed up frontend rendering", "To avoid error handling"],
    correct_index: 1,
    explanation: "Transactions ensure all-or-nothing behavior for related writes."
  },
  {
    question_text: "What does rate limiting primarily protect against?",
    options: ["Visual bugs", "Abuse and service overload", "Schema migrations", "Cookie formatting issues"],
    correct_index: 1,
    explanation: "Rate limiting helps keep APIs available and abuse-resistant."
  },
  {
    question_text: "Why is monitoring alert noise dangerous?",
    options: ["More alerts always means better monitoring", "Excessive noise can hide critical incidents", "It improves SLA compliance automatically", "It reduces MTTR by default"],
    correct_index: 1,
    explanation: "Noisy alerts desensitize teams and delay real incident response."
  },
  {
    question_text: "What should post-release verification include?",
    options: ["No checks after deploy", "Smoke tests and key metric monitoring", "Only social media updates", "Deleting old dashboards"],
    correct_index: 1,
    explanation: "Verification confirms the release behaves correctly in production."
  }
];

const DESIGN_QUESTIONS = [
  {
    question_text: "What is the first step in a strong UI/UX process?",
    options: ["Start coding immediately", "Understand user goals and context", "Choose colors first", "Skip stakeholder input"],
    correct_index: 1,
    explanation: "Effective design starts with user needs and context."
  },
  {
    question_text: "Why are user personas used in product design?",
    options: ["To replace user research", "To guide design decisions around real needs", "To increase UI complexity", "To avoid accessibility"],
    correct_index: 1,
    explanation: "Personas keep design aligned with target users."
  },
  {
    question_text: "What does information architecture primarily define?",
    options: ["Animation speed only", "How content is organized and navigated", "Database indexes", "Deployment strategy"],
    correct_index: 1,
    explanation: "Information architecture structures content for clarity."
  },
  {
    question_text: "What is the goal of wireframing?",
    options: ["Finalize colors and shadows", "Explore layout and flow quickly", "Ship production assets", "Replace usability testing"],
    correct_index: 1,
    explanation: "Wireframes validate structure before visual polish."
  },
  {
    question_text: "Why is visual hierarchy important?",
    options: ["To hide key actions", "To guide attention to important elements", "To reduce readability", "To avoid spacing systems"],
    correct_index: 1,
    explanation: "Hierarchy helps users scan and act efficiently."
  },
  {
    question_text: "Which choice most improves readability in interfaces?",
    options: ["Tiny low-contrast text", "Adequate contrast and spacing", "Random font sizes", "No alignment"],
    correct_index: 1,
    explanation: "Readable typography and spacing are foundational UX factors."
  },
  {
    question_text: "What is the purpose of usability testing?",
    options: ["Validate assumptions with real users", "Only check code quality", "Choose backend framework", "Avoid iterations"],
    correct_index: 0,
    explanation: "Usability tests reveal friction points in actual usage."
  },
  {
    question_text: "What is a design system best used for?",
    options: ["Unique style in every screen", "Consistency and reusable UI patterns", "Removing all experimentation", "Replacing product strategy"],
    correct_index: 1,
    explanation: "Design systems improve consistency and delivery speed."
  },
  {
    question_text: "What does accessibility-first design prioritize?",
    options: ["Only color trends", "Usability for people with diverse abilities", "Desktop users only", "Ignoring keyboard navigation"],
    correct_index: 1,
    explanation: "Accessible design broadens usability and inclusion."
  },
  {
    question_text: "Why are clear microcopy and labels important?",
    options: ["They reduce user confusion and errors", "They are purely decorative", "They replace validation rules", "They increase cognitive load"],
    correct_index: 0,
    explanation: "Clear language improves comprehension and confidence."
  },
  {
    question_text: "What is the value of prototyping in UI/UX?",
    options: ["To avoid feedback", "To test interactions before development", "To skip stakeholder review", "To lock designs too early"],
    correct_index: 1,
    explanation: "Prototypes allow early interaction validation."
  },
  {
    question_text: "Which is a good method for improving conversion in a funnel?",
    options: ["Add more required form fields", "Remove friction and clarify next steps", "Hide pricing details", "Use inconsistent buttons"],
    correct_index: 1,
    explanation: "Reducing friction increases completion rates."
  },
  {
    question_text: "What does responsive design ensure?",
    options: ["One layout for all devices", "Layouts adapt across screen sizes", "Desktop-only support", "No testing on mobile"],
    correct_index: 1,
    explanation: "Responsive design supports multi-device usability."
  },
  {
    question_text: "Why should error states be thoughtfully designed?",
    options: ["Users never make mistakes", "Clear recovery guidance reduces frustration", "Errors should be hidden", "Errors should block all progress"],
    correct_index: 1,
    explanation: "Helpful error states improve task recovery."
  },
  {
    question_text: "What is the role of A/B testing in UX optimization?",
    options: ["Random design decisions", "Comparing variants with measurable outcomes", "Replacing user interviews completely", "Avoiding analytics"],
    correct_index: 1,
    explanation: "A/B testing supports evidence-based design changes."
  },
  {
    question_text: "Why should primary actions be visually distinct?",
    options: ["To reduce discoverability", "To help users identify the main next step", "To increase ambiguity", "To prevent completion"],
    correct_index: 1,
    explanation: "Clear CTAs improve task completion."
  },
  {
    question_text: "What is progressive disclosure in UX?",
    options: ["Show all options at once", "Reveal complexity when needed", "Hide all settings forever", "Avoid onboarding"],
    correct_index: 1,
    explanation: "Progressive disclosure lowers cognitive load."
  },
  {
    question_text: "What does a user journey map help identify?",
    options: ["Only typography scale", "Pain points and opportunities across steps", "Backend response formats", "Deployment failures"],
    correct_index: 1,
    explanation: "Journey mapping surfaces end-to-end friction and gaps."
  },
  {
    question_text: "Why is consistency in interaction patterns important?",
    options: ["It increases learning effort", "It makes interfaces predictable", "It prevents component reuse", "It replaces documentation"],
    correct_index: 1,
    explanation: "Predictability reduces user effort and errors."
  },
  {
    question_text: "What is the best use of whitespace in interfaces?",
    options: ["Fill every area with content", "Improve readability and grouping", "Hide navigation", "Reduce contrast intentionally"],
    correct_index: 1,
    explanation: "Whitespace improves focus and information scanning."
  },
  {
    question_text: "What is a practical KPI for UX quality?",
    options: ["Bounce rate, completion rate, and error rate", "Only number of icons", "Only code line count", "Only CPU usage"],
    correct_index: 0,
    explanation: "Behavioral metrics indicate real experience quality."
  },
  {
    question_text: "Why should onboarding be task-focused?",
    options: ["To overwhelm users with all features", "To help users reach value quickly", "To delay first success", "To avoid guidance"],
    correct_index: 1,
    explanation: "Good onboarding accelerates time-to-value."
  },
  {
    question_text: "What is the purpose of interaction feedback (loading, success, error states)?",
    options: ["To increase uncertainty", "To keep users informed about system status", "To replace backend validation", "To hide actions"],
    correct_index: 1,
    explanation: "Feedback reduces uncertainty and improves trust."
  },
  {
    question_text: "What should happen before finalizing a major redesign?",
    options: ["Ship without validation", "Validate with user testing and analytics", "Ignore support tickets", "Discard prior learnings"],
    correct_index: 1,
    explanation: "Validation reduces redesign risk and improves outcomes."
  },
  {
    question_text: "Why are accessible color contrast ratios important?",
    options: ["For visual style only", "For legibility and inclusive reading", "To replace typography", "To avoid design tokens"],
    correct_index: 1,
    explanation: "Contrast directly affects readability and accessibility."
  },
  {
    question_text: "What does heuristic evaluation provide?",
    options: ["Expert review against known UX principles", "Automated database backups", "A code linter report", "A release deployment plan"],
    correct_index: 0,
    explanation: "Heuristic evaluation identifies common UX issues quickly."
  },
  {
    question_text: "Why should form design minimize required fields?",
    options: ["To reduce completion rates", "To lower friction and abandonment", "To remove data integrity checks", "To hide legal consent"],
    correct_index: 1,
    explanation: "Simpler forms improve completion and user satisfaction."
  },
  {
    question_text: "What is the role of content hierarchy in dashboard UX?",
    options: ["Expose all data equally", "Prioritize key insights and actions", "Remove navigation labels", "Hide critical metrics"],
    correct_index: 1,
    explanation: "Hierarchy ensures users see what matters first."
  },
  {
    question_text: "Why should mobile interactions consider thumb reach?",
    options: ["Because users only use keyboard", "To improve comfort and task speed", "To increase accidental taps", "To avoid responsive layouts"],
    correct_index: 1,
    explanation: "Ergonomic placement improves mobile usability."
  },
  {
    question_text: "What is the strongest reason to run design retrospectives?",
    options: ["To assign blame", "To capture learnings and improve process", "To avoid future testing", "To freeze the design system"],
    correct_index: 1,
    explanation: "Retrospectives help teams improve design decisions over time."
  }
];

function resolveBankBySkill(skillName) {
  const normalized = String(skillName || "").toLowerCase();
  if (
    normalized.includes("ui") ||
    normalized.includes("ux") ||
    normalized.includes("design") ||
    normalized.includes("figma")
  ) {
    return DESIGN_QUESTIONS;
  }
  return TECHNICAL_QUESTIONS;
}

export function buildAssessmentQuestions({ skillName, requestedCount = 20, assessmentId = "" }) {
  const bank = resolveBankBySkill(skillName);
  const count = Math.max(20, Number(requestedCount) || 20);
  const prefix = String(assessmentId || "assessment").replace(/[^a-zA-Z0-9]/g, "").slice(0, 10) || "assessment";

  const questions = [];
  for (let index = 0; index < count; index += 1) {
    const source = bank[index % bank.length];
    const questionNumber = index + 1;
    const questionId = `${prefix}_q${String(questionNumber).padStart(2, "0")}`;
    const questionText = String(source.question_text || "").replaceAll("{skill}", skillName || "this skill");

    const options = OPTION_KEYS.map((key, optionIndex) => ({
      key,
      label: source.options?.[optionIndex] || "",
    }));

    questions.push({
      question_id: questionId,
      question_text: questionText,
      options,
      correct_option: OPTION_KEYS[source.correct_index] || "A",
      explanation: source.explanation || "",
    });
  }

  return questions;
}

