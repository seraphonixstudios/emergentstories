# Story-Book Architecture Builder

## Project Overview

**Project Name:** The Story Weaver  
**Type:** Web Application (Single Page Application)  
**Core Functionality:** A creative story-building application with drag-and-drop tools that helps users construct stories, worlds, and characters using intuitive visual components.  
**Target Users:** Aspiring writers, particularly those stepping into their creative journey.

---

## UI/UX Specification

### Layout Structure

**Main Layout:**
- Fixed sidebar (280px) on left - contains tools, templates, and components palette
- Main canvas area (remaining width) - where story blueprint is built
- Top header bar (64px) - project name, save/export actions, settings
- Floating inspiration panel (bottom-right) - gentle prompts and questions

**Page Sections:**
1. **Header Bar** - App title, current project name, action buttons
2. **Component Palette** - Scrollable list of draggable elements
3. **Story Canvas** - Main workspace with visual blueprint
4. **Properties Panel** - Appears when element selected (right side, 300px)
5. **Inspiration Drawer** - Collapsible panel with creative prompts

**Responsive Breakpoints:**
- Desktop: > 1024px (full layout)
- Tablet: 768px - 1024px (collapsible sidebar)
- Mobile: < 768px (stacked layout, bottom sheet for tools)

### Visual Design

**Color Palette:**
- Primary: `#8B7355` (Warm Brown - like aged book pages)
- Secondary: `#D4A574` (Golden Sand - parchment)
- Accent: `#E8C8A9` (Soft Peach - warmth)
- Background: `#FDF8F3` (Cream White - clean canvas)
- Surface: `#FFFFFF` (Pure White - cards)
- Text Primary: `#4A3F35` (Deep Brown)
- Text Secondary: `#7A6B5E` (Muted Brown)
- Success: `#7BA05B` (Sage Green)
- Highlight: `#C9A86C` (Gilded Gold)
- Border: `#E5DDD3` (Light Tan)

**Typography:**
- Headings: 'Cormorant Garamond', serif - elegant, book-like
- Body: 'Nunito', sans-serif - friendly, readable
- Accent/Labels: 'Caveat', cursive - handwritten feel
- Sizes:
  - H1: 32px, weight 600
  - H2: 24px, weight 500
  - H3: 18px, weight 500
  - Body: 15px, weight 400
  - Small: 13px, weight 400

**Spacing System:**
- Base unit: 8px
- xs: 4px, sm: 8px, md: 16px, lg: 24px, xl: 32px, xxl: 48px

**Visual Effects:**
- Card shadows: `0 2px 8px rgba(74, 63, 53, 0.08)`
- Hover shadows: `0 4px 16px rgba(74, 63, 53, 0.12)`
- Border radius: 12px (cards), 8px (buttons), 20px (pills)
- Transitions: 0.3s ease-out for all interactions
- Subtle paper texture overlay on canvas background
- Gentle fade-in animations for new elements (0.4s)

### Components

**1. Story Template Cards**
- Selectable cards with icon, title, description
- Templates: Hero's Journey, Romance Arc, Mystery Structure, Children's Tale, Mythic Epic
- States: default, hover (lift + shadow), selected (gold border)

**2. Character Cards**
- Draggable card with portrait placeholder, name, role, traits
- Fields: Name, Role (Protagonist/Antagonist/Supporting), Description, Traits (tags)
- Visual: Portrait circle, elegant border, handwritten-style label

**3. Setting Blocks**
- Visual placeholder for world/environment
- Fields: Name, Description, Mood (color picker), Time Period
- Visual: Illustrated placeholder box with atmospheric color

**4. Chapter Scaffolds**
- Numbered chapter containers
- Fields: Title, Synopsis, Status (Draft/In Progress/Complete)
- Visual: Book spine appearance, page-like interior

**5. Emotional Beats**
- Small draggable markers for story emotions
- Types: Hope, Fear, Joy, Sorrow, Surprise, Conflict, Resolution
- Visual: Circular with emoji-style icon, colored by emotion

**6. Plot Twists**
- Diamond-shaped markers
- Fields: Description, Impact level
- Visual: Shiny effect, stands out from other elements

**7. Dialogue Prompts**
- Speech bubble style elements
- Fields: Character, Context, Sample dialogue
- Visual: Quote-style presentation

**8. Theme Selectors**
- Dropdown/pill selectors for themes
- Options: Love, Loss, Growth, Redemption, Betrayal, Discovery, etc.
- Visual: Tag-style with soft colors

**9. Color Palettes**
- Pre-defined mood palettes
- Options: Dawn (warm), Dusk (cool), Storm (dramatic), Garden (fresh), Midnight (mysterious)
- Visual: 5-color swatch groups

**10. Visual Placeholders**
- Empty frames for scene/character art
- Upload or generate placeholder
- Visual: Dashed border, camera icon, gentle prompt

---

## Functionality Specification

### Core Features

**1. Template Selection**
- On first load, present template selection modal
- 5 story structure templates with descriptions
- Selecting template populates canvas with structure
- Can skip or change later

**2. Drag-and-Drop System**
- All components draggable from palette to canvas
- Components can be repositioned on canvas
- Visual feedback during drag (ghost element)
- Drop zones highlight when valid

**3. Canvas Management**
- Infinite canvas with pan and zoom
- Minimap in corner for navigation
- Grid snap option for alignment
- Zoom controls (fit, 50%, 100%, 150%, 200%)

**4. Component Properties**
- Click element to open properties panel
- Edit all fields inline
- Changes save automatically
- Rich text support for descriptions

**5. Story Structure Visualization**
- Template provides initial structure (nodes/connectors)
- Visual flow showing story arc
- Connectors between related elements
- Color coding by story section

**6. Inspiration Engine**
- Floating button opens inspiration drawer
- Contextual prompts based on current elements
- "Spark" button generates random creative prompt
- Gentle questions to prompt reflection

**7. Auto-Save**
- Local storage saves every change
- Visual indicator of save status
- Version history (last 10 saves)

**8. Export Options**
- Export as JSON (project file)
- Export as formatted text (for writing)
- Export as image (PNG of canvas)
- Print-friendly view

### User Interactions and Flows

**First-Time Flow:**
1. Welcome modal with warm introduction
2. Name input for project
3. Template selection (or skip)
4. Guided tour of tools (optional)
5. Empty canvas ready to create

**Adding Elements:**
1. Click element in palette (or drag)
2. Element appears on canvas
3. Click to select and edit properties
4. Drag to reposition

**Building Story:**
1. Start with template or blank canvas
2. Add characters, settings, chapters
3. Connect elements to show relationships
4. Use emotional beats to map feelings
5. Add plot twists and dialogue prompts

**Seeking Inspiration:**
1. Click spark/lightbulb icon
2. Drawer slides up with prompts
3. Prompts relate to current work
4. Click prompt to add to canvas as note

### Edge Cases

- Empty canvas: Show encouraging placeholder message
- No project name: Default to "Untitled Story"
- Very long text: Truncate with expand option
- Many elements: Performance optimization, virtualization
- Lost connection: Graceful degradation, local-first

---

## Acceptance Criteria

### Visual Checkpoints
- [ ] Warm, book-like aesthetic throughout
- [ ] All text is readable with good contrast
- [ ] Animations are smooth and gentle
- [ ] Components have clear visual hierarchy
- [ ] Drag-and-drop feels natural and responsive
- [ ] Mobile layout is usable

### Functional Checkpoints
- [ ] Can select a story template
- [ ] Can drag components to canvas
- [ ] Can edit component properties
- [ ] Can save project to local storage
- [ ] Can export project in multiple formats
- [ ] Inspiration prompts work and are contextual
- [ ] Canvas pan and zoom works smoothly

### Emotional Checkpoints
- [ ] Interface feels welcoming, not overwhelming
- [ ] Microcopy maintains warm, encouraging tone
- [ ] Celebratory moments feel genuine
- [ ] User feels in control, not pressured
- [ ] Creativity feels supported and magical
