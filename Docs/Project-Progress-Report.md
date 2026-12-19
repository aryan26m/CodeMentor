<div align="center">

**DEPARTMENT OF COMPUTER SCIENCE AND ENGINEERING**  
**KAMLA NEHRU INSTITUTE OF TECHNOLOGY, SULTANPUR**

**ACADEMIC SESSION: 2026–27**

# PROJECT PROGRESS REPORT
## ON
# CODEMENTOR AI: AI PROGRAMMING LEARNING PLATFORM

*Submitted in partial fulfillment of the requirements for the award of the degree of*

**BACHELOR OF TECHNOLOGY**  
*IN*  
**INFORMATION TECHNOLOGY**

**Submitted By**  
1. Ashutosh Maurya (`[Insert Roll No.]`)  
2. `[Insert Team Member 2 (Roll No.)]`  
3. `[Insert Team Member 3 (Roll No.)]`  
4. `[Insert Team Member 4 (Roll No.)]`

**Under the Guidance of**  
`[Insert Guide Name 1]`  
`[Insert Guide Name 2]`

</div>

---

## ABSTRACT

The **CodeMentor AI: AI Programming Learning Platform** is a web-based application designed to make learning programming languages and Data Structures and Algorithms (DSA) structured, engaging, and personalized through a unified digital experience. The platform brings together structured courses, curated DSA problem sheets, an integrated in-browser coding workspace, real-time activity and mistake tracking, an explainable Decision Tree suggestion engine, a Socratic AI tutor, an AI study hub, classrooms, certificates, and administrative management.

Conventional programming preparation is often scattered across multiple websites, static problem lists, external coding judges, note-taking tools, and generic chatbots. Because learning activity is spread across disconnected services, learners may find it difficult to choose an appropriate starting point, identify recurring error patterns, understand whether their solving speed matches their experience level, or obtain guided hints without seeing full answers. The proposed platform addresses this fragmentation by providing a single interface that combines practice, progress tracking, study assistance, and adaptive guidance.

The core frontend, backend, database schema, authentication flow, live activity tracing, coding workspace, curated problem bank, rule-based recommendations, and Decision Tree suggestion engine are already developed. The application follows a modular full-stack web architecture powered by Next.js, React, TypeScript, Tailwind CSS, and MongoDB Atlas, with an integrated Monaco code editor and a multi-provider Large Language Model fallback chain. Over 1,600 deduplicated programming and DSA problems alongside 60 language-aware concept notes are integrated directly into the platform. At this mid-term stage, core development is complete, while replacing paid external AI APIs with a custom fine-tuned tutor model, conducting real-user pilot retraining, integrating an isolated Docker code-execution sandbox, completing automated testing, and performing final deployment remain in progress.

**Keywords:** Adaptive Learning, Programming Education, Artificial Intelligence, Decision Tree, Socratic AI Tutor, Error Classification, Data Structures and Algorithms, Personalized Recommendations, Next.js, MongoDB, Web Application.

---

## TABLE OF CONTENTS

| Section / Chapter Title | Page No. |
| :--- | :---: |
| Cover Page | i |
| Abstract | ii |
| Table of Contents | iii |
| List of Abbreviations | v |
| List of Symbols | vi |
| List of Figures | vii |
| List of Tables | viii |
| **1. Introduction** | **1** |
| 1.1 Introduction | 1 |
| 1.2 Motivation | 1 |
| 1.3 Scope of the Project | 1 |
| **2. Problem Statement and Objectives** | **2** |
| 2.1 Problem Statement | 2 |
| 2.2 Objectives | 2 |
| **3. Existing and Proposed System** | **3** |
| 3.1 Existing System | 3 |
| 3.2 Limitations of Existing System | 3 |
| 3.3 Proposed System | 3 |
| 3.4 Advantages | 4 |
| **4. System Requirements and Architecture** | **4** |
| 4.1 Functional Requirements | 4 |
| 4.2 Non-Functional Requirements | 5 |
| 4.3 System Architecture | 5 |
| **5. Adaptive Suggestion Engine and AI Tutor Workflow** | **6** |
| 5.1 Decision Tree Suggestion Engine Functionality | 6 |
| 5.2 Socratic AI Tutor and Study Hub Workflow | 7 |
| **6. Technologies and Tools Used** | **8** |
| 6.1 Software Technologies and Tools | 8 |
| 6.2 Hardware Requirements | 8 |
| 6.3 Development, Deployment, and Security Considerations | 9 |
| **7. Work Completed So Far** | **10** |
| 7.1 Frontend Architecture | 10 |
| 7.2 Major Frontend Components | 10 |
| 7.3 Frontend Component Workflow | 11 |
| 7.4 Frontend Development Progress | 11 |
| 7.5 Frontend Evidence | 12 |
| **8. Backend API Functionality and AI Integration** | **14** |
| 8.1 Backend Architecture | 14 |
| 8.2 Backend API Functionality | 14 |
| 8.3 Backend API Specification | 15 |
| 8.4 AI Tutor and Multi-Provider Service Functionality | 16 |
| 8.5 Open-Source Question Bank and Notes Integration | 16 |
| 8.6 Integration Implementation Status | 17 |
| **9. Testing, Challenges, Remaining Work, and Gantt Chart** | **18** |
| 9.1 Testing Methodology | 18 |
| 9.2 Testing Summary | 18 |
| 9.3 Challenges Faced | 19 |
| 9.4 Remaining Work | 19 |
| 9.5 Gantt Chart | 20 |
| **10. Conclusion and References** | **21** |
| 10.1 Conclusion | 21 |
| 10.2 References | 21 |

---

## LIST OF ABBREVIATIONS

| Abbreviation | Full Form |
| :--- | :--- |
| **AI** | Artificial Intelligence |
| **API** | Application Programming Interface |
| **CART** | Classification and Regression Trees |
| **CSS** | Cascading Style Sheets |
| **CSV** | Comma-Separated Values |
| **DBMS** | Database Management System |
| **DSA** | Data Structures and Algorithms |
| **F1** | F1-Score (Harmonic Mean of Precision and Recall) |
| **HTML** | Hypertext Markup Language |
| **HTTP** | Hypertext Transfer Protocol |
| **IDE** | Integrated Development Environment |
| **JSON** | JavaScript Object Notation |
| **JWT** | JSON Web Token |
| **LLM** | Large Language Model |
| **LoRA / QLoRA** | Low-Rank Adaptation / Quantized Low-Rank Adaptation |
| **MCQ** | Multiple-Choice Question |
| **ML** | Machine Learning |
| **NLP** | Natural Language Processing |
| **ODM** | Object Data Modeling |
| **PDF** | Portable Document Format |
| **RBAC** | Role-Based Access Control |
| **REST** | Representational State Transfer |
| **SSR** | Server-Side Rendering |
| **TLE** | Time Limit Exceeded |
| **UI** | User Interface |
| **URL** | Uniform Resource Locator |
| **UX** | User Experience |

---

## LIST OF SYMBOLS

| Symbol | Description |
| :---: | :--- |
| `→` | Direction of data flow |
| `↔` | Bidirectional communication |
| `+` | Combination or integration |
| `=` | Represents or denotes |
| `%` | Percentage |
| `/` | Separation or alternative |
| `()` | Additional information or grouping |
| `[]` | Placeholder or optional element |
| $G$ | Gini Impurity of a Decision Tree node |
| $p_i$ | Proportion of samples belonging to class $i$ |
| $C$ | Total number of output action classes |

---

## LIST OF FIGURES

| Figure No. | Figure Title | Page No. |
| :--- | :--- | :---: |
| **Figure 4.1** | Overall System Architecture of CodeMentor AI | 5 |
| **Figure 5.1** | Adaptive Decision Tree Suggestion Workflow | 6 |
| **Figure 5.2** | Socratic AI Tutor and Study Hub Interaction Workflow | 7 |
| **Figure 7.1** | Frontend Component Interaction Workflow | 11 |
| **Figure 7.2** | Login and Registration Interfaces | 12 |
| **Figure 7.3** | First-Login Onboarding Interface | 12 |
| **Figure 7.4** | Adaptive DSA Practice Explorer and Suggestion Interface | 12 |
| **Figure 7.5** | In-App Coding Workspace and AI Study Hub Interfaces | 13 |
| **Figure 8.1** | Backend and External Service Communication Architecture | 14 |
| **Figure 9.1** | Testing Workflow of CodeMentor AI | 18 |
| **Figure 9.2** | Project Development Gantt Chart | 20 |

---

## LIST OF TABLES

| Table No. | Table Title | Page No. |
| :--- | :--- | :---: |
| **Table 4.1** | Functional Requirements | 4 |
| **Table 4.2** | Skill-Adjusted Expected Solving Time Matrix | 5 |
| **Table 5.1** | Decision Tree Input Features | 6 |
| **Table 5.2** | Decision Tree Output Action Classes | 7 |
| **Table 6.1** | Software Technologies and Tools Used | 8 |
| **Table 7.1** | Major Frontend Components | 10 |
| **Table 7.2** | Frontend Development Progress | 11 |
| **Table 8.1** | Backend API Specification | 15 |
| **Table 8.2** | Integration Implementation Status | 17 |
| **Table 9.1** | Testing Summary | 18 |

---

## 1. INTRODUCTION

### 1.1 Introduction
Programming and Data Structures and Algorithms (DSA) are foundational skills for computer science education and software engineering careers. Developing strong problem-solving ability requires consistent practice, timely feedback on errors, structured concept revision, and difficulty progression matched to each learner's experience level. However, learning resources are commonly dispersed across static checklists, separate coding websites, independent blogs, and generic chatbots, making structured progress difficult to maintain.

**CodeMentor AI** is developed as a centralized web platform through which learners can enroll in structured programming courses, practice curated DSA and language problem sheets inside an integrated in-browser code editor, review language-specific concept notes, track their activity and mistakes automatically, receive explainable next-step recommendations from a trained Decision Tree model, and study using a Socratic AI tutor and study hub. The platform serves both learners—including college students, working professionals, and self-learners—and administrators responsible for managing courses, exercises, users, and analytics.

### 1.2 Motivation
The primary motivation behind this project is to make programming preparation more structured, transparent, and supportive for individual learners. Many students have access to thousands of online problems, yet struggle to decide what to study next when they repeatedly encounter the same mistake, spend far longer than expected on a problem, or feel overwhelmed by unguided difficulty jumps. A single intelligent platform that observes real in-app practice behavior and explains why it suggests a specific note, easier foundation problem, or revision drill can significantly reduce frustration and improve learning consistency.

### 1.3 Scope of the Project
- User registration, login, role-based access control, profile management, and a multi-step first-login onboarding experience.
- Structured programming courses with lessons, video lectures, exercises, progress tracking, daily streaks, badges, and verifiable certificates.
- Unified DSA and programming-language practice explorer built from curated open-source problem sheets and repositories, with search, topic, and difficulty filters.
- Integrated in-app coding workspace supporting Python, C++, and JavaScript with visible and hidden test cases, live timers, draft autosave, and reference notes.
- Real-time activity and mistake tracing linked to weighted topic mastery, rule-based course recommendations, and an explainable Decision Tree suggestion engine.
- Socratic AI tutor with solution-leak prevention, alongside an AI study hub for structured notes, quizzes, flashcards, and complexity analysis.
- Classroom management, assignments, notifications, and administrative dashboards for content and user management.

---

## 2. PROBLEM STATEMENT AND OBJECTIVES

### 2.1 Problem Statement
Learners preparing for university coursework, coding assessments, and technical interviews often depend on multiple disconnected services. This creates several difficulties:
- **Fragmented Learning Resources:** Course notes, problem lists, code editors, test environments, and AI explanations are spread across different platforms.
- **Limited Mistake-Aware Guidance:** Conventional practice websites return pass or fail verdicts without connecting repeated error categories, hint reliance, or solving time to tailored study guidance.
- **Uniform Difficulty Pacing:** Static problem sheets do not adjust expected solving time or recommended progression according to whether a learner is a beginner, intermediate, or advanced coder.
- **Lack of Structured Remedial Support:** When learners get stuck on a problem, static lists offer no automatic detour toward easier prerequisite questions, concise concept notes, or relevant lessons.
- **Opaque and Fragile AI Assistance:** Generic chatbots may give away full answers directly without encouraging thinking, and single-provider AI integrations can fail during service limits or outages.

Therefore, an integrated adaptive programming platform is required to unify practice, activity tracing, explainable recommendations, Socratic tutoring, and centralized administration.

### 2.2 Objectives
The main objective of this project is to develop a user-friendly, traceable, and adaptive programming learning platform that guides each learner effectively through every stage of preparation.
- Develop a responsive full-stack web application for learners, educators, and administrators.
- Provide a clean authentication flow and a first-login onboarding wizard that aligns dashboard goals and pacing with each user's profile.
- Integrate curated open-source DSA problem sheets and language-aware concept notes into a unified, searchable catalogue.
- Build an in-app coding workspace with live timers, draft autosave, active-time heartbeats, and automated error classification.
- Develop an explainable Decision Tree suggestion engine and complementary rule-based recommendations to guide next-step study actions.
- Provide a Socratic AI tutor with solution-leak safeguards and an AI study hub supporting lecture notes, quizzes, flashcards, and complexity analysis.
- Design a resilient multi-provider AI layer today, with a planned transition to a self-hosted fine-tuned tutor model to eliminate reliance on paid external APIs.
- Test and verify all frontend, backend, database, machine learning, and AI integration modules.

---

## 3. EXISTING AND PROPOSED SYSTEM

### 3.1 Existing System
Existing programming preparation typically relies on separate websites, static spreadsheets or PDF problem sheets, third-party online judges, independent documentation blogs, and standalone chatbots. While these resources individually provide useful material, learners must switch frequently between tools to read concepts, write code, track mistakes, revise weak topics, and resolve doubts.

### 3.2 Limitations of Existing System
- Learning material, coding environments, notes, and AI assistance are distributed across multiple platforms.
- External judge workflows lack unified tracking of active study time, repeated mistake categories, and hint usage connected back to topic mastery.
- Standard practice lists treat beginners and experienced learners with identical pacing expectations.
- Stuck learners must manually search for easier prerequisite problems and supporting lessons.
- Generic AI chatbots often reveal complete solutions instead of guiding learners step by step, and single-provider setups risk downtime under quota limits.
- Platform content, learner progress, and classroom activities are not managed through one centralized system.

### 3.3 Proposed System
The proposed **CodeMentor AI** platform provides a unified interface for learning programming languages and DSA. After registering and completing a brief first-login onboarding wizard, learners access a personalized dashboard, structured courses, a searchable DSA practice catalogue, an integrated coding workspace, and AI-assisted study tools.

As learners write, run, and submit code inside the platform, CodeMentor AI automatically traces active study time, elapsed solving duration, draft code, submission verdicts, hint requests, and categorized mistakes. These signals feed a weighted topic mastery calculator, a transparent rule-based recommendation engine, and an explainable Decision Tree suggestion engine that recommends the most suitable next action—such as reading concept notes, taking a remedial detour, solving a similar-pattern problem, practicing optimization, revising an overdue concept, or stepping up to a harder challenge. A Socratic AI tutor with solution-leak prevention and an AI study hub complement the core learning flow, while administrators manage courses, exercises, users, and analytics centrally.

### 3.4 Advantages
- Centralized access to courses, curated DSA practice, notes, coding workspaces, and study tools.
- Built-in, real-time tracing of study time, submission outcomes, hints, and recurring error categories.
- Explainable machine learning recommendations that clearly show why each action is suggested.
- Skill-adjusted pacing that adapts expected solving time for beginner, intermediate, and advanced learners.
- Socratic tutoring safeguards that discourage full-answer leakage and promote independent thinking.
- High AI reliability via multi-provider fallback, backed by a roadmap toward self-hosted model deployment.
- Centralized administration, classrooms, and verifiable certificate management.

---

## 4. SYSTEM REQUIREMENTS AND ARCHITECTURE

### 4.1 Functional Requirements

The system provides the following core functional capabilities:

*Table 4.1 — Functional Requirements*

| ID | Functional Requirement | Description |
| :--- | :--- | :--- |
| **FR01** | User Authentication and Onboarding | Register, log in, log out, manage JWT sessions, and complete a 4-step first-login onboarding wizard. |
| **FR02** | Course and Lesson Management | Browse enrolled courses, view lessons and video lectures, and track completion progress. |
| **FR03** | Curated DSA Problem Discovery | Search and filter over 1,600 DSA and language problems by sheet, topic, difficulty, and company tag. |
| **FR04** | In-App Coding and Tracing Workspace | Edit, run, and submit code in Python, C++, or JavaScript with live timers, session heartbeats, drafts, and test cases. |
| **FR05** | Automated Error Classification | Categorize failed attempts into structured error types such as syntax, runtime, timeout, edge-case, or approach errors. |
| **FR06** | Adaptive Suggestions and Detours | Predict the best next study action using a Decision Tree model and insert remedial detour packs when learners are stuck. |
| **FR07** | Mastery, Streaks, and Recommendations | Compute weighted topic mastery, award streaks and badges, and display explainable rule-based recommendations. |
| **FR08** | Socratic AI Tutor and Study Hub | Deliver leak-checked hints, structured lecture notes with PDF/Markdown export, quizzes, flashcards, and complexity analysis. |
| **FR09** | Classrooms, Certificates, and Admin | Manage classrooms, assignments, verifiable certificates, user roles, platform content, and analytics. |

### 4.2 Non-Functional Requirements
- **Performance:** Pages, catalogue queries, and local Decision Tree predictions should respond rapidly; active-time heartbeats are capped to ignore idle periods.
- **Security:** Passwords must be securely hashed, protected endpoints must enforce authentication and role-based access, inputs must be validated, and hidden test outputs must be masked.
- **Scalability:** The modular architecture should accommodate additional courses, problem sheets, languages, and growing learner data.
- **Reliability:** The application should handle invalid inputs, API quota limits, and external service failures gracefully through multi-provider fallback and offline debugging guidance.
- **Usability:** Interfaces must be responsive, accessible with strong contrast across light and dark themes, and easy to navigate on desktop and mobile devices.
- **Maintainability:** Reusable UI components, modular backend services, and strongly typed interfaces should simplify ongoing updates.

### 4.3 System Architecture
The platform follows a modular full-stack architecture organized into presentation, API, intelligence, database, and external-service layers. The frontend renders responsive pages and interactive coding views; the backend processes requests, manages authentication, and coordinates tracing and business logic; MongoDB Atlas stores structured application records and telemetry; the Decision Tree and rules engines generate explainable recommendations; and the AI service layer powers tutoring, study generation, and code evaluation.

```mermaid
flowchart TB
  User["Learner / Educator / Admin"] --> UI["Next.js & React Frontend<br/>(Responsive Light & Dark UI)"]
  UI --> API["Next.js Backend APIs<br/>(REST Route Handlers)"]
  API --> DB["MongoDB Atlas<br/>(Courses, Problems, Progress & Tracing)"]
  API --> ML["Decision Tree & Rules Engine<br/>(Adaptive Recommendations)"]
  API --> AI["Multi-Provider AI Layer<br/>(Tutor, Study Hub & Code Judge)"]
```
*Figure 4.1 — Overall System Architecture of CodeMentor AI.*

**Architecture Flow:** User → Frontend Interface → Backend APIs → Database / Decision Tree & Rules Engine / AI Services → Response → Interface Update.

*Table 4.2 — Skill-Adjusted Expected Solving Time Matrix*

| Skill Level | Easy | Medium | Hard |
| :--- | :---: | :---: | :---: |
| **Beginner** | 40 min | 65 min | 90 min |
| **Intermediate** | 25 min | 40 min | 60 min |
| **Advanced** | 15 min | 25 min | 45 min |

---

## 5. ADAPTIVE SUGGESTION ENGINE AND AI TUTOR WORKFLOW

### 5.1 Decision Tree Suggestion Engine Functionality
The adaptive Decision Tree suggestion engine is a core intelligent module of CodeMentor AI. Rather than presenting problems in a fixed linear order, it evaluates 15 learner signals—covering profile context, mastery, solving speed, error patterns, and revision history—to predict the most helpful next action.

The model uses the **Classification and Regression Trees (CART)** algorithm with **Gini Impurity** as the splitting criterion. It was trained on a balanced dataset of **1,200 labeled learner scenarios** (957 training samples and 243 unseen test samples using a stratified 80/20 split), with pre-pruning limits (`maxDepth = 6` and `minSamplesSplit = 8`) to prevent overfitting and approximately 4% label noise to encourage generalization. On the unseen test set, the model correctly classified **227 out of 243 scenarios**, achieving **93.42% test accuracy** and **93.40% Macro F1-score**. Because every prediction traverses simple threshold rules, the platform displays the exact reasoning path to the learner, and inference runs locally in under a millisecond.

```mermaid
flowchart LR
  Attempt["Student Runs or Submits Code"] --> Trace["Live Time, Hints & Attempt Tracing"]
  Trace --> Classify["Automated Error Classification"]
  Classify --> Tree["CART Decision Tree Model"]
  Tree -->|"Predicted Action + Path"| Rank["Problem & Note Selection"]
  Rank --> Output["Next Problem, Language Notes &<br/>Remedial Detour Pack"]
```
*Figure 5.1 — Adaptive Decision Tree Suggestion Workflow.*

*Table 5.1 — Decision Tree Input Features*

| Category | Features | Description |
| :--- | :--- | :--- |
| **Profile & Context** | Skill level, practice mode, track, language | Captures learner experience, selected mode (Practice, Revision, Interview Prep), and active language. |
| **Mastery & Speed** | Topic mastery, recent pass rate, sheet progress, time ratio, gave-up flag | Measures progress, accuracy, and whether solving took longer than the skill-adjusted target. |
| **Error Signals** | Consecutive failures, repeated error type, error repeat count, hints used | Tracks recurring blockers (syntax, runtime, timeout, edge case, or wrong approach) across recent attempts. |
| **Revision History** | Days since last solved, solved with heavy hints | Identifies concepts that are overdue for active recall or were solved with heavy assistance. |

*Table 5.2 — Decision Tree Output Action Classes*

| Action Class | Typical Condition | Platform Guidance | Precision | Recall | F1-Score |
| :--- | :--- | :--- | :---: | :---: | :---: |
| **Read Concept Notes** | Beginner with low mastery or repeated syntax/approach errors | Opens concise, language-specific concept notes before coding again. | 90.24% | 94.87% | 92.50% |
| **Solve Easier Foundation** | Repeated failures or gave up on a problem | Inserts a **Remedial Detour Pack** (easier questions, notes, hint, and course link). | 100.00% | 87.80% | 93.51% |
| **Solve Similar Pattern** | Repeated edge-case errors or slow solving speed (3×–4× target) | Recommends a similar-pattern problem to build fluency and speed. | 95.00% | 92.68% | 93.83% |
| **Practice Optimization** | Repeated time-limit errors | Suggests a problem focused on better time and space complexity. | 90.70% | 95.12% | 92.86% |
| **Spaced Revision Recall** | Revision mode with overdue or heavily hinted solves | Resurfaces a previously solved problem for active recall. | 95.24% | 95.24% | 95.24% |
| **Step-Up Challenge** | High mastery, strong pass rate, zero recent failures | Advances the learner to a harder or next-pattern problem. | 90.24% | 94.87% | 92.50% |

### 5.2 Socratic AI Tutor and Study Hub Workflow
Alongside the Decision Tree engine, the **Socratic AI Tutor** helps learners debug their own code through progressive hint levels (1, 2, or 3) rather than giving away complete solutions. When a learner asks a question, the backend combines the problem description, reference solution, latest failed test output, relevant lesson excerpt, and recent chat history before calling the AI layer in structured JSON mode.

To protect academic integrity and encourage learning, every generated reply passes through a **solution-leak check**. Replies containing code blocks exceeding three lines (or 180 characters) or showing high token overlap with the reference solution trigger an automatic stricter retry. Daily free-tier usage limits are also enforced, and a deterministic debugging checklist is returned if external AI services are unavailable.

The **AI Study Hub** extends this pipeline to generate structured lecture notes (with copy, Markdown, and PDF export), adaptive multiple-choice quizzes, active-recall flashcards, and Big-O time and space complexity analysis. All AI requests currently pass through a multi-provider fallback chain—trying Google Gemini first, then Groq, and finally NVIDIA NIM models—to keep services reliable.

```mermaid
flowchart LR
  Input["Question, Code & Hint Level"] --> Context["Context Builder & Quota Check"]
  Context --> Chain["Multi-Provider AI Layer<br/>(Gemini → Groq → NVIDIA)"]
  Chain --> Guard["Solution-Leak Check &<br/>Schema Validation"]
  Guard --> Reply["Guided Hint + Logged Interaction"]
```
*Figure 5.2 — Socratic AI Tutor and Study Hub Interaction Workflow.*

---

## 6. TECHNOLOGIES AND TOOLS USED

### 6.1 Software Technologies and Tools

The project uses a modern full-stack web and AI development ecosystem. The following table summarizes the primary technologies adopted.

*Table 6.1 — Software Technologies and Tools Used*

| Technology | Purpose |
| :--- | :--- |
| **Next.js (App Router) & React** | Full-stack framework for server-rendered pages, API routes, and reusable UI components. |
| **TypeScript** | End-to-end static typing across frontend, backend, rules, and ML modules. |
| **Tailwind CSS** | Responsive styling and unified Warm Beige and Espresso design tokens. |
| **MongoDB Atlas & Mongoose** | Cloud NoSQL database and object data modeling for all application records and tracing logs. |
| **NextAuth.js** | JWT-based authentication, optional Google sign-in, and protected session handling. |
| **Monaco Editor** | In-browser code editor supporting Python, C++, and JavaScript with syntax highlighting. |
| **Framer Motion, Recharts & Lucide** | Smooth interface transitions, dashboard visualizations, and consistent icons. |
| **Zod & bcryptjs** | Request schema validation and secure password hashing. |
| **Gemini, Groq & NVIDIA AI APIs** | Primary and fallback LLM providers for tutoring, study tools, and code evaluation. |
| **jsPDF & react-markdown** | Markdown rendering and downloadable PDF export for generated study notes. |
| **Node.js / tsx** | Runtime for data ingestion scripts, database seeding, and Decision Tree training. |
| **Vitest, Playwright & ESLint** | Configured unit testing, browser testing, and code-quality tooling. |
| **Git, GitHub & VS Code** | Version control, collaboration, and development environment. |

### 6.2 Hardware Requirements
The platform can be developed and operated on standard modern computing hardware:
- **Processor:** Intel Core i3/i5 or equivalent AMD processor and above.
- **Memory:** Minimum 8 GB RAM recommended for development; 16 GB preferable for multitasking.
- **Storage:** Sufficient SSD storage for source code, dependencies, local datasets, and development tools.
- **Network:** Stable internet connection for cloud database access and external AI services.
- **Display:** Standard desktop or laptop display; responsive layouts also support tablets and mobile devices.

### 6.3 Development, Deployment, and Security Considerations
Development is carried out locally using VS Code, Node.js scripts, browser developer tools, and static type checking. Sensitive configuration—including database connection strings, authentication secrets, and AI API keys—is stored strictly in environment variables and excluded from version control. The platform applies password hashing, request validation, MongoDB operator sanitization, rate limiting on sensitive endpoints, masked hidden test results, and solution-leak safeguards on AI responses.

---

## 7. WORK COMPLETED SO FAR

### 7.1 Frontend Architecture
The frontend is constructed using Next.js App Router, React, and Tailwind CSS, supported by a library of 20 reusable interface primitives. A unified **60-30-10 Warm Beige and Espresso** color palette—paired with a React 19-compatible theme provider—delivers comfortable, high-contrast reading across both light and dark modes. Pages communicate with backend APIs to synchronize learner profiles, course progress, code attempts, AI suggestions, and study resources in real time.

### 7.2 Major Frontend Components

1. **Navigation and Global Search:** Provides single-line navigation across core sections, a command palette, notifications, streak indicator, and light/dark theme toggle.
2. **Authentication and Onboarding:** Handles clean registration, login, and a 4-step first-login onboarding wizard capturing learner role, skill level, goal, preferred language, and daily target.
3. **Learner Dashboard:** Displays personalized goal alignment, progress metrics, topic mastery charts, streaks, earned badges, and quick access to practice.
4. **Courses and Lesson Viewer:** Presents the course catalogue, syllabus breakdown, video lectures, markdown lessons, and completion tracking.
5. **DSA Practice Explorer:** Offers searchable browsing across curated problem sheets with topic pills, difficulty filters, beginner-first ordering, and the Decision Tree suggestion card.
6. **In-App Coding Workspaces:** Provides split-pane Monaco editors for both structured course exercises and open DSA problems, featuring live timers, test cases, language notes, hints, and instant feedback banners.
7. **AI Study Hub and Socratic Tutor:** Hosts structured lecture notes with PDF/Markdown export, quizzes, flashcards, Big-O complexity analysis, and multi-turn Socratic chat.
8. **Classrooms, Certificates, and Admin Portal:** Supports group learning, assignments, verifiable digital certificates, and administrative content and user management.

*Table 7.1 — Major Frontend Components*

| Component | Technology | Purpose |
| :--- | :--- | :--- |
| Navigation & Search Palette | React / Next.js | Site-wide navigation, quick search, theme toggle, and notifications. |
| Authentication & Onboarding | React / NextAuth | Account access and 4-step first-login personalization wizard. |
| Learner Dashboard | React / Recharts | Displays aligned goals, progress stats, mastery charts, streaks, and badges. |
| Course & Lesson Interface | React / Markdown | Course discovery, video lectures, lesson reading, and progress updates. |
| DSA Practice Explorer | React / Tailwind | Sheet, topic, and difficulty filtering with explainable ML suggestions. |
| In-App Coding Workspaces | Monaco Editor | Code editing, live timers, test execution, notes, hints, and verdicts. |
| AI Study Hub | React / jsPDF | Lecture notes, quizzes, flashcards, and Big-O complexity analyzer. |
| Socratic AI Tutor | React / AI APIs | Multi-turn guided debugging chat with hint levels and ratings. |
| Classrooms, Certificates & Admin | React / Recharts | Assignments, public certificate verification, and admin dashboards. |

### 7.3 Frontend Component Workflow

```mermaid
flowchart LR
  Auth["Login / Register"] --> OB["4-Step Onboarding"]
  OB --> Dash["Personalized Dashboard"]
  Dash --> Explore["DSA & Course Explorer"]
  Explore --> IDE["In-App Coding Workspace<br/>(Timer, Tests & Live Tracing)"]
  IDE --> Next["Adaptive Next Step /<br/>Study Hub / Tutor"]
```
*Figure 7.1 — Frontend Component Interaction Workflow.*

### 7.4 Frontend Development Progress

*Table 7.2 — Frontend Development Progress*

| Frontend Component | Technology | Progress Status |
| :--- | :--- | :---: |
| Project structure, routing, and 24 pages | Next.js / React | Completed |
| Unified Warm Beige and Espresso design system | Tailwind CSS | Completed |
| Theme provider with light and dark modes | React Context | Completed |
| Login and clean registration interfaces | NextAuth / React | Completed |
| First-login 4-step onboarding wizard | React / REST API | Completed |
| Personalized learner dashboard and charts | React / Recharts | Completed |
| DSA practice explorer and suggestion card | React / Decision Tree API | Completed |
| In-app Monaco coding workspaces | Monaco Editor / React | Completed |
| AI Study Hub (notes, quizzes, flashcards, analyzer) | React / jsPDF | Completed |
| Socratic AI tutor interface | React / AI APIs | Completed |
| Theme polish on legacy classroom and admin views | Tailwind CSS | In Progress |

### 7.5 Frontend Evidence
This section documents the primary user-facing screens built for CodeMentor AI. Screenshots from the running application should be placed in the corresponding figure areas before final submission:
- **Figure 7.2:** Login and Registration Interfaces.
- **Figure 7.3:** First-Login 4-Step Onboarding Interface.
- **Figure 7.4:** Adaptive DSA Practice Explorer and Decision Tree Suggestion Card.
- **Figure 7.5:** In-App Monaco Coding Workspace and AI Study Hub Interfaces.

---

## 8. BACKEND API FUNCTIONALITY AND AI INTEGRATION

### 8.1 Backend Architecture
The backend is built with Next.js App Router Route Handlers (48 API endpoints) communicating with MongoDB Atlas through Mongoose (28 data models). It serves as the central coordination layer between the frontend interface, database, rule-based recommendation engine, trained Decision Tree model, and AI services. Connections are cached for efficiency, and DNS resolution safeguards ensure reliable cloud connectivity during local development.

```mermaid
flowchart LR
  Frontend["React Frontend"] --> API["Backend REST APIs"]
  API --> DB["MongoDB Atlas"]
  API --> Engine["Decision Tree &<br/>Rules Engine"]
  API --> AI["Multi-Provider<br/>AI Services"]
```
*Figure 8.1 — Backend and External Service Communication Architecture.*

### 8.2 Backend API Functionality
1. **Authentication and Onboarding APIs:** Handle user registration, secure password verification, JWT session management, profile updates, and onboarding preferences.
2. **Activity and Progress Tracing APIs:** Capture active coding seconds via capped heartbeats, autosave code drafts, log submissions, track lesson completion, update weighted topic mastery, and award streaks and badges.
3. **DSA Catalogue and Suggestion APIs:** Query over 1,600 deduplicated problems and 60 language-aware concept notes, execute the CART Decision Tree model, and persist remedial detour packs.
4. **In-App Problem and Evaluation APIs:** Deliver curated and dynamically generated problem statements, examples, constraints, starter code, and test cases; evaluate submitted code; classify error types; compute skill-adjusted time ratios; and save suggestion feedback.
5. **AI Tutor and Study Hub APIs:** Generate leak-checked Socratic hints, collect learner ratings, create and store lecture notes, run adaptive quizzes, build flashcards, and analyze code complexity.
6. **Classroom, Certificate, and Admin APIs:** Manage classrooms, assignments, notifications, verifiable certificates, global search, and administrative CRUD and analytics.

### 8.3 Backend API Specification

The following table summarizes representative endpoints implemented in the backend:

*Table 8.1 — Backend API Specification*

| Method | Endpoint | Functionality |
| :--- | :--- | :--- |
| `POST` | `/api/register` | Create a new learner account with secure password hashing. |
| `GET / POST / PATCH` | `/api/profile/onboarding` | Retrieve or update onboarding role, level, goal, language, and daily target. |
| `GET` | `/api/dashboard/learner` | Return dashboard summary, onboarding profile, mastery, streaks, and badges. |
| `POST` | `/api/sessions/heartbeat` | Record active coding duration for accurate study-time tracing. |
| `GET / POST` | `/api/drafts` | Load or autosave learner code drafts. |
| `POST` | `/api/submissions/run` & `/submit` | Execute or submit course exercises and trigger progress updates. |
| `GET` | `/api/recommendations` | Return transparent rule-based course recommendations. |
| `GET` | `/api/dsa/questions` | Filter curated DSA and language problems by sheet, topic, and difficulty. |
| `GET / POST` | `/api/dsa/suggest` | Retrieve Decision Tree metadata or generate next-step suggestions and detours. |
| `GET` | `/api/dsa/question/[slug]` | Load problem description, examples, constraints, starter code, notes, and tests. |
| `POST` | `/api/dsa/evaluate` | Evaluate submitted code, classify errors, compute time ratio, and log telemetry. |
| `POST` | `/api/dsa/feedback` | Save suggestion acceptance and mastery gate outcomes for future retraining. |
| `POST` | `/api/tutor/chat` & `/rate` | Provide leak-checked Socratic hints and record learner ratings. |
| `GET / POST / DELETE` | `/api/study/notes` & `/quiz` | Manage AI-generated lecture notes and quiz attempts. |
| `GET / POST / PUT / DELETE` | `/api/admin/*` | Administrative management of courses, lessons, exercises, topics, and users. |

### 8.4 AI Tutor and Multi-Provider Service Functionality
At present, AI generation across tutoring, study tools, dynamic problem packs, and code evaluation operates through a unified provider interface backed by an automatic fallback chain: Google Gemini serves as the primary model, followed by Groq and NVIDIA NIM models when errors or quota limits occur. Response parsers handle markdown-fenced JSON reliably across providers.

As part of the upcoming project phase, **paid external LLM APIs are planned to be replaced with a self-hosted, fine-tuned open-weights Socratic Tutor model** trained via LoRA/QLoRA on anonymized, high-rated interaction pairs. Because the tutor already communicates through an abstract provider interface, the custom model can be swapped in without altering the surrounding application logic.

### 8.5 Open-Source Question Bank and Notes Integration
To populate the adaptive practice module with realistic, industry-relevant material, an automated ingestion pipeline normalizes and deduplicates curated open-source DSA sheets and public problem repositories. The resulting MongoDB catalogue stores **1,607 unique problems** (`1,601` DSA problems and `6` language fundamentals drills; `409` Easy, `895` Medium, and `303` Hard), enriched with topic tags, algorithmic patterns, company frequency tags, sheet memberships (`270` unique items tagged across curated sheets), and links to **60 language-aware concept notes** spanning 15 core topics.

### 8.6 Integration Implementation Status

*Table 8.2 — Integration Implementation Status*

| Module | Implementation Activity | Current Status |
| :--- | :--- | :---: |
| Frontend & Design System | Core pages, reusable UI primitives, light/dark themes, and onboarding | Completed |
| Backend & Database | REST APIs, MongoDB Atlas schema, authentication, and RBAC | Completed |
| Activity & Mistake Tracing | Heartbeat timer, workspace timer, drafts, mistake logs, mastery, and streaks | Completed |
| Open-Source Question Bank | Normalized and synced 1,607 unique problems and 60 concept notes | Completed |
| Rule-Based Recommendations | Six transparent rules explaining suggested lessons and exercises | Completed |
| Decision Tree Engine | Trained 15-feature CART model (93.42% accuracy, 93.40% Macro F1) | Completed |
| In-App Coding Workspace | Monaco editor, test cases, notes, reference code, and live ML feedback | Completed |
| Socratic Tutor & Study Hub | Leak-checked hints, notes/PDF export, quizzes, flashcards, and analyzer | Completed |
| Multi-Provider AI Fallback | Automatic failover across Gemini, Groq, and NVIDIA services | Completed |
| Custom Fine-Tuned Tutor Model | Replace paid external LLM APIs with self-hosted LoRA/QLoRA model | In Progress |
| Real-User Pilot & Retraining | Collect live learner feedback and retrain the Decision Tree model | In Progress |
| Isolated Docker Sandbox | Wire deterministic container runner alongside the AI code judge | In Progress |
| Automated Testing & UI Polish | Add unit/end-to-end suites and finish legacy admin/classroom theming | In Progress |
| Deployment | Final cloud deployment and production verification | Pending |

---

## 9. TESTING, CHALLENGES, REMAINING WORK, AND GANTT CHART

### 9.1 Testing Methodology
Verification is carried out across multiple complementary stages:
1. **Static Type Checking:** Full TypeScript compilation verifies type safety across frontend components, API handlers, models, rules, and ML code.
2. **ML Split Evaluation:** The CART Decision Tree is evaluated on a stratified 80/20 holdout split using accuracy, Macro F1-score, per-class precision/recall, and a confusion matrix.
3. **Scenario Smoke Testing:** Representative learner profiles are tested against the suggestion engine to confirm expected actions and remedial detour triggers.
4. **Data Ingestion and API Verification:** Automated sync checks confirm deduplicated storage of problems and notes in MongoDB Atlas and valid JSON API responses.
5. **UI and Responsive Verification:** Key routes are manually reviewed in the browser across both light and dark themes for layout, readability, and authentication behavior.
6. **Automated Regression & Security Testing (Ongoing):** Unit, end-to-end browser, and security checks are being expanded prior to final deployment.

```mermaid
flowchart LR
  Design["Test Case Design"] --> Static["Type Check &<br/>Scenario Tests"]
  Static --> API["API & Database<br/>Verification"]
  API --> ML["ML Holdout<br/>Evaluation"]
  ML --> Verify["UI & Final<br/>Verification"]
```
*Figure 9.1 — Testing Workflow of CodeMentor AI.*

### 9.2 Testing Summary

*Table 9.1 — Testing Summary*

| Test Area | Purpose / Expected Verification | Status |
| :--- | :--- | :---: |
| Static Type Checking | Verify zero TypeScript errors across pages, APIs, models, and ML modules. | Completed |
| Data Ingestion Verification | Confirm 1,607 unique problems and 60 notes sync cleanly to MongoDB Atlas. | Completed |
| Decision Tree Evaluation | Evaluate 15-feature CART model on 243 unseen test samples (93.42% accuracy). | Completed |
| Adaptive Scenario Checks | Confirm repeated syntax errors trigger detours and 3.5× time triggers reinforcement. | Completed |
| UI & Theme Verification | Verify Warm Beige light mode, Espresso dark mode, and clean console output. | Completed |
| Automated Unit & E2E Testing | Build comprehensive Vitest and Playwright regression test suites. | In Progress |
| Real-User Pilot Evaluation | Measure reductions in repeated errors and time ratios on real learners. | In Progress |
| Security & Production QA | Complete final security audit, load testing, and deployment checks. | In Progress |

### 9.3 Challenges Faced
- **Theme Library Hydration Conflict:** The third-party theme helper produced inline script warnings under React 19. This was resolved by building a lightweight, React 19-compatible theme provider.
- **Visual Contrast Consistency:** Legacy dark-toned styling clashed with the newly introduced light Warm Beige theme on certain pages. This was resolved by migrating components to semantic surface and text design tokens.
- **Cloud Database DNS Resolution:** Local development on Windows experienced SRV DNS lookup failures when connecting to MongoDB Atlas. Adding explicit fallback DNS servers resolved the issue reliably.
- **AI Availability and Output Formatting:** External LLM rate limits and markdown-fenced JSON responses occasionally interrupted requests. Implementing automatic multi-provider failover and response fence cleaning stabilized these workflows.
- **Capturing Real Practice Telemetry:** Linking out to external coding platforms prevented automatic mistake tracking. Building the integrated in-app coding workspace resolved this by keeping attempts, timers, and verdicts inside CodeMentor AI.

### 9.4 Remaining Work
A substantial portion of the project (approximately 50–60%) is complete. The main remaining activities before final submission are:
- Replace paid external LLM APIs (Gemini, Groq, NVIDIA) with a self-hosted, LoRA/QLoRA fine-tuned open-weights Socratic Tutor model validated for JSON reliability and low solution leakage.
- Automatically hydrate the DSA practice explorer with live database history on initial load and conduct a real-user pilot (15–30 students) to retrain the Decision Tree on collected feedback logs.
- Integrate the optional isolated Docker execution sandbox alongside the AI code judge for deterministic multi-language grading.
- Complete theme alignment across legacy classroom and administrative screens.
- Finish automated Vitest/Playwright regression testing, security verification, cloud deployment, and final report documentation.

### 9.5 Gantt Chart

The timeline below follows the September–April project schedule. **Completed** items are shown in green, **In Progress** items in yellow, and **Pending** items in white.

| Project Phase | Sep | Oct | Nov | Dec | Jan | Feb | Mar | Apr |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Wireframing and Requirement Analysis | 🟩 | 🟩 | | | | | | |
| Core Platform, Auth, Tracing, and Study Hub | | 🟩 | 🟩 | | | | | |
| Database Design and Question Bank Ingestion | | | 🟩 | 🟩 | | | | |
| Decision Tree Engine and Error Classification | | | | 🟩 | | | | |
| In-App Coding Workspace and AI Fallback Layer | | | | 🟩 | | | | |
| First-Login Onboarding and Unified UI System | | | | 🟩 | | | | |
| Custom Fine-Tuned Tutor Model (Replace Paid APIs) | | | | 🟨 | 🟨 | ⬜ | | |
| Real-User Pilot and Decision Tree Retraining | | | | 🟨 | 🟨 | ⬜ | | |
| Docker Sandbox and Automated Test Suites | | | | | ⬜ | ⬜ | | |
| Final Deployment and Documentation | | | | | | | ⬜ | ⬜ |

*Figure 9.2 — Project Development Gantt Chart (September 2026 – April 2027).*

---

## 10. CONCLUSION AND REFERENCES

### 10.1 Conclusion
**CodeMentor AI** is being developed as a unified, adaptive programming learning platform combining structured courses, curated DSA practice sheets, an integrated in-app coding workspace, real-time activity and mistake tracing, rule-based recommendations, an explainable Decision Tree suggestion engine, a leak-checked Socratic AI tutor, an AI study hub, classrooms, certificates, and administrative management.

At the current **50–60% completion stage**, the core frontend, backend, database architecture, open-source problem bank ingestion (over 1,600 unique problems and 60 language-aware notes), live tracing pipelines, trained Decision Tree model (93.42% test accuracy and 93.40% Macro F1), multi-provider AI fallback chain, onboarding flow, and Warm Beige and Espresso design system are complete and verified. The remaining work will focus on replacing paid external LLM APIs with a self-hosted fine-tuned Socratic Tutor model, conducting a real-user pilot to retrain the suggestion engine on authentic learner outcomes, integrating an isolated Docker sandbox executor, completing automated testing and UI finishing, and deploying the platform for final evaluation.

### 10.2 References
1. Breiman, L., Friedman, J. H., Olshen, R. A., & Stone, C. J. (1984). *Classification and Regression Trees (CART)*. Wadsworth & Brooks/Cole.
2. Hu, E. J., et al. (2021). *LoRA: Low-Rank Adaptation of Large Language Models*. arXiv:2106.09685.
3. Next.js Documentation, “Next.js App Router,” https://nextjs.org/docs.
4. React Documentation, “React — The Library for Web and Native User Interfaces,” https://react.dev/.
5. MongoDB Documentation, “MongoDB Manual,” https://www.mongodb.com/docs/.
6. Google AI for Developers, “Gemini API Documentation,” https://ai.google.dev/gemini-api/docs.
7. Monaco Editor for React, https://github.com/suren-atoyan/monaco-react.
8. Tailwind CSS Documentation, https://tailwindcss.com/docs.
9. OWASP Foundation, “OWASP Top Ten Web Application Security Risks,” https://owasp.org/www-project-top-ten/.
