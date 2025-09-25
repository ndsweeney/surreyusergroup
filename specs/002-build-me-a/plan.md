
# Implementation Plan: Static Blockbuster Video Platform

**Branch**: `002-build-me-a` | **Date**: 2025-09-23 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `C:\Users\nathan\Documents\Github Repos\surreyusergroup\specs\002-build-me-a\spec.md`

## Execution Flow (/plan command scope)
```
1. Load feature spec from Input path
   → If not found: ERROR "No feature spec at {path}"
2. Fill Technical Context (scan for NEEDS CLARIFICATION)
   → Detect Project Type from context (web=frontend+backend, mobile=app+api)
   → Set Structure Decision based on project type
3. Fill the Constitution Check section based on the content of the constitution document.
4. Evaluate Constitution Check section below
   → If violations exist: Document in Complexity Tracking
   → If no justification possible: ERROR "Simplify approach first"
   → Update Progress Tracking: Initial Constitution Check
5. Execute Phase 0 → research.md
   → If NEEDS CLARIFICATION remain: ERROR "Resolve unknowns"
6. Execute Phase 1 → contracts, data-model.md, quickstart.md, agent-specific template file (e.g., `CLAUDE.md` for Claude Code, `.github/copilot-instructions.md` for GitHub Copilot, `GEMINI.md` for Gemini CLI, `QWEN.md` for Qwen Code or `AGENTS.md` for opencode).
7. Re-evaluate Constitution Check section
   → If new violations: Refactor design, return to Phase 1
   → Update Progress Tracking: Post-Design Constitution Check
8. Plan Phase 2 → Describe task generation approach (DO NOT create tasks.md)
9. STOP - Ready for /tasks command
```

**IMPORTANT**: The /plan command STOPS at step 7. Phases 2-4 are executed by other commands:
- Phase 2: /tasks command creates tasks.md
- Phase 3-4: Implementation execution (manual or via tools)

## Summary
Netflix-inspired static blockbuster video platform for Surrey User Group podcasts with vanilla HTML/CSS/JS. Features modern, slick design with progressive enhancement, static file architecture, and innovative concepts including retro nostalgia UI, immersive video discovery, social proof elements, and gamification features. Built for performance (<3s load), accessibility, and mobile-first experience.

## Technical Context
**Language/Version**: HTML5, CSS3 (Grid/Flexbox), JavaScript ES2020+  
**Primary Dependencies**: None (vanilla approach) - Intersection Observer API, CSS Custom Properties, localStorage for client-side state  
**Storage**: Static JSON files for podcast metadata, localStorage for user preferences, no backend database  
**Testing**: Browser-based testing with HTML5 validation, Lighthouse performance audits, cross-browser testing  
**Target Platform**: Static hosting (GitHub Pages, Netlify, Vercel) with CDN distribution for global performance
**Project Type**: single - static website with no backend components  
**Performance Goals**: <3 seconds load time on 3G, Lighthouse score >90, First Contentful Paint <1.5s  
**Constraints**: No server-side processing, progressive enhancement required, mobile-first design, WCAG 2.1 AA compliance  
**Scale/Scope**: ~50-100 podcast episodes initially, pagination at 12-24 items per page, responsive across all device sizes

## Constitution Check
*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

**Static-First Architecture**: ✅ Feature uses only static files, external CDNs for video, client-side payment integration
**Progressive Enhancement**: ✅ Core functionality works without JavaScript, navigation uses standard HTML
**Content Organization**: ✅ Structured metadata, consistent pagination, static file generation process
**Performance-First**: ✅ <3s load times, optimized images, minified assets, no render-blocking dependencies  
**Mobile-First Design**: ✅ Responsive layouts, 44px+ touch targets, mobile-optimized checkout flows

## Project Structure

### Documentation (this feature)
```
specs/002-build-me-a/
├── plan.md              # This file (/plan command output)
├── research.md          # Phase 0 output (/plan command)
├── data-model.md        # Phase 1 output (/plan command)
├── quickstart.md        # Phase 1 output (/plan command)
├── contracts/           # Phase 1 output (/plan command)
└── tasks.md             # Phase 2 output (/tasks command - NOT created by /plan)
```

### Source Code (repository root)
```
# Static Website Structure
public/
├── index.html           # Homepage
├── about.html           # About page  
├── podcasts.html        # Podcast listings (page 1)
├── podcasts-page-*.html # Additional paginated pages
├── css/
│   ├── main.css         # Core styles
│   ├── components.css   # Reusable components
│   └── responsive.css   # Media queries
├── js/
│   ├── main.js          # Core functionality
│   ├── pagination.js    # Pagination enhancement
│   └── video-player.js  # Video enhancement
├── data/
│   ├── podcasts.json    # Podcast metadata
│   └── site-config.json # Site configuration
├── images/
│   ├── thumbnails/      # Video thumbnails
│   ├── branding/        # Logo, icons
│   └── ui/             # Interface elements
└── assets/
    ├── fonts/          # Custom fonts
    └── icons/          # SVG icons

tests/
├── html-validation/     # HTML5 validation tests
├── performance/         # Lighthouse tests
├── accessibility/       # WCAG compliance tests
└── cross-browser/      # Browser compatibility tests
```

**Structure Decision**: Single project (static website) - no backend components required

## Phase 0: Outline & Research
1. **Extract unknowns from Technical Context** above:
   - For each NEEDS CLARIFICATION → research task
   - For each dependency → best practices task
   - For each integration → patterns task

2. **Generate and dispatch research agents**:
   ```
   For each unknown in Technical Context:
     Task: "Research {unknown} for {feature context}"
   For each technology choice:
     Task: "Find best practices for {tech} in {domain}"
   ```

3. **Consolidate findings** in `research.md` using format:
   - Decision: [what was chosen]
   - Rationale: [why chosen]
   - Alternatives considered: [what else evaluated]

**Output**: research.md with all NEEDS CLARIFICATION resolved

## Phase 1: Design & Contracts
*Prerequisites: research.md complete*

1. **Extract entities from feature spec** → `data-model.md`:
   - Entity name, fields, relationships
   - Validation rules from requirements
   - State transitions if applicable

2. **Generate API contracts** from functional requirements:
   - For each user action → endpoint
   - Use standard REST/GraphQL patterns
   - Output OpenAPI/GraphQL schema to `/contracts/`

3. **Generate contract tests** from contracts:
   - One test file per endpoint
   - Assert request/response schemas
   - Tests must fail (no implementation yet)

4. **Extract test scenarios** from user stories:
   - Each story → integration test scenario
   - Quickstart test = story validation steps

5. **Update agent file incrementally** (O(1) operation):
   - Run `.specify/scripts/powershell/update-agent-context.ps1 -AgentType copilot`
     **IMPORTANT**: Execute it exactly as specified above. Do not add or remove any arguments.
   - If exists: Add only NEW tech from current plan
   - Preserve manual additions between markers
   - Update recent changes (keep last 3)
   - Keep under 150 lines for token efficiency
   - Output to repository root

**Output**: data-model.md, /contracts/*, failing tests, quickstart.md, agent-specific file

## Phase 2: Task Planning Approach
*This section describes what the /tasks command will do - DO NOT execute during /plan*

**Task Generation Strategy**:
- Load `.specify/templates/tasks-template.md` as base
- Generate tasks from Phase 1 design docs (contracts, data model, quickstart)
- HTML page creation tasks (index.html, about.html, podcasts.html + pagination pages)
- CSS development tasks (main.css, components.css, responsive.css with mobile-first approach)
- JavaScript enhancement tasks (main.js, pagination.js, video-player.js with progressive enhancement)
- Data file creation tasks (podcasts.json, site-config.json with example content)
- Asset optimization tasks (image compression, icon creation, font subset)
- Testing tasks (HTML5 validation, performance audits, accessibility checks)

**Ordering Strategy**:
- **Setup Phase**: Project structure, example data files, basic HTML templates
- **Core Styling**: CSS foundation with constitutional compliance (performance, mobile-first)
- **Content Implementation**: HTML pages with semantic markup and accessibility
- **Progressive Enhancement**: JavaScript layers for improved UX
- **Asset Optimization**: Image processing, icon creation, performance tuning
- **Testing & Validation**: Cross-browser testing, performance audits, constitutional compliance verification

**Estimated Output**: 30-35 numbered, ordered tasks focusing on static file generation and constitutional compliance

**IMPORTANT**: This phase is executed by the /tasks command, NOT by /plan

## Phase 3+: Future Implementation
*These phases are beyond the scope of the /plan command*

**Phase 3**: Task execution (/tasks command creates tasks.md)  
**Phase 4**: Implementation (execute tasks.md following constitutional principles)  
**Phase 5**: Validation (run tests, execute quickstart.md, performance validation)

## Complexity Tracking
*Fill ONLY if Constitution Check has violations that must be justified*

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| [e.g., 4th project] | [current need] | [why 3 projects insufficient] |
| [e.g., Repository pattern] | [specific problem] | [why direct DB access insufficient] |


## Progress Tracking
*This checklist is updated during execution flow*

**Phase Status**:
- [x] Phase 0: Research complete (/plan command)
- [x] Phase 1: Design complete (/plan command)
- [x] Phase 2: Task planning complete (/plan command - describe approach only)
- [ ] Phase 3: Tasks generated (/tasks command)
- [ ] Phase 4: Implementation complete
- [ ] Phase 5: Validation passed

**Gate Status**:
- [x] Initial Constitution Check: PASS
- [x] Post-Design Constitution Check: PASS
- [x] All NEEDS CLARIFICATION resolved
- [x] Complexity deviations documented (None - fully compliant)

---
*Based on Constitution v1.0.0 - See `/memory/constitution.md`*
