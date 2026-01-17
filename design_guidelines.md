# InsightMap AI - Design Guidelines

## 1. Brand Identity

**Purpose**: Transform business conversations into structured decisions. This is a professional intelligence tool, not a casual note-taker.

**Aesthetic Direction**: Editorial/Executive
- Confident typographic hierarchy (like business publications)
- Maximum clarity, zero decoration
- Sophisticated without being cold
- Premium materials (deep surfaces, subtle elevation)
- Information density balanced with breathing room

**Memorable Element**: The diagrams ARE the product. While competitors show text, InsightMap renders beautiful, interactive decision frameworks that feel like they belong in a strategy deck.

**Differentiation**: This feels like software built for executives, not students. Every interaction conveys professionalism and precision.

## 2. Navigation Architecture

**Root Navigation**: Tab Bar (4 tabs + Floating Action)

Tabs (left to right):
1. **Home** - Dashboard of recent recordings & insights
2. **Library** - All recordings organized by date/type
3. **[Floating Record Button]** - Core action (centered, elevated)
4. **Frameworks** - Browse/learn decision frameworks
5. **Account** - Profile, settings, subscription

**Auth**: Required (cloud sync, team features)
- Apple Sign-In + Google Sign-In
- Profile includes avatar, display name, subscription tier
- Settings: Delete account nested under Account > Settings > Delete Account

## 3. Screen-by-Screen Specifications

### 3.1 Home (Dashboard)
**Purpose**: Quick access to recent insights and status overview

**Layout**:
- Header: Transparent, title "Home", search icon (right)
- Content: Scrollable
  - Usage stats card (minutes remaining, tier badge)
  - "Recent Recordings" section (last 5)
  - "Continue Editing" section (unfinished diagrams)
- Safe area: top (headerHeight + Spacing.xl), bottom (tabBarHeight + Spacing.xl)

**Components**: Cards with metadata (date, duration, summary preview), horizontal scroll for frameworks

**Empty State**: Show upgrade CTA if at limit, onboarding cards for new users

### 3.2 Library (All Recordings)
**Purpose**: Browse and search all recordings

**Layout**:
- Header: Transparent, title "Library", filter icon (left), search icon (right)
- Content: List (FlatList) of recording cards
- Safe area: top (headerHeight + Spacing.xl), bottom (tabBarHeight + Spacing.xl)

**Components**: Filterable list (Strategy, Ops, Product, Retro tags), swipe actions (delete, share)

**Empty State**: Illustration + "Record your first meeting" CTA

### 3.3 Record (Modal)
**Purpose**: Capture live audio or upload file

**Layout**:
- Full-screen modal (presented from floating button)
- Header: Standard, title "New Recording", cancel button (left)
- Content: Non-scrollable
  - Large record button (center)
  - Waveform visualization (live)
  - Timer
  - Meeting type selector (chips below waveform)
  - Upload button (bottom)
- Safe area: standard modal insets

**Components**: Circular record button with pulse animation, segmented meeting type selector, file picker

### 3.4 Processing (Modal)
**Purpose**: Show progress while AI processes

**Layout**:
- Full-screen modal
- Header: Standard, title "Processing", close disabled until complete
- Content: Centered
  - Progress indicator (circular)
  - Status text ("Transcribing...", "Generating summary...", "Creating diagrams...")
  - Estimated time remaining
- Safe area: standard modal insets

**Components**: Animated progress ring, step indicator

### 3.5 Insight Detail
**Purpose**: View transcript, summaries, and diagrams for one recording

**Layout**:
- Header: Transparent, back button (left), share + more (right)
- Content: Scrollable
  - Metadata card (title, date, duration, editable)
  - Tabbed content (Transcript | Summaries | Diagrams)
  - Each tab scrollable within container
- Floating: Export button (bottom right, elevated with shadow)
- Safe area: top (headerHeight + Spacing.xl), bottom (tabBarHeight + Spacing.xl + 80 for floating button)

**Components**: Horizontal tab switcher, timestamp-linked transcript, editable summary bullets, interactive diagram viewer

**Empty State**: N/A (always has content post-processing)

### 3.6 Summary Editor
**Purpose**: Edit and regenerate summaries

**Layout**:
- Header: Standard, cancel (left), "Save" (right)
- Content: Scrollable form
  - Summary type selector (dropdown)
  - Length toggle (Ultra-short, Standard, Detailed)
  - Editable bullet points
  - "Regenerate" button
  - Custom prompt input (Pro feature)
- Safe area: top (Spacing.xl), bottom (insets.bottom + Spacing.xl)

**Components**: Bulleted list editor, chip selector, text input, toggle

### 3.7 Diagram Viewer
**Purpose**: View and interact with generated frameworks

**Layout**:
- Header: Standard, back (left), framework switcher (right)
- Content: Zoomable/pannable canvas
  - Mind map / Fishbone / Action map rendered
  - Node labels interactive (tap to edit)
- Floating: Edit mode toggle (top right), export (bottom right)
- Safe area: top (Spacing.xl), bottom (tabBarHeight + Spacing.xl + 80)

**Components**: SVG/canvas-based diagram, pinch-zoom container, floating action buttons with subtle shadow

### 3.8 Frameworks (Browse)
**Purpose**: Learn about and explore decision frameworks

**Layout**:
- Header: Transparent, title "Frameworks", search (right)
- Content: Scrollable grid (2 columns)
  - Framework cards (illustration + name + description)
  - "Pro" badge on locked items
- Safe area: top (headerHeight + Spacing.xl), bottom (tabBarHeight + Spacing.xl)

**Components**: Cards with framework preview illustrations, lock icon overlay

**Empty State**: N/A (always has content)

### 3.9 Account
**Purpose**: Manage profile and subscription

**Layout**:
- Header: Transparent, title "Account"
- Content: Scrollable form
  - Avatar + display name
  - Subscription tier card (upgrade CTA if Free)
  - Settings list (Notifications, Privacy, Terms, Logout)
  - Danger zone (Delete Account, nested)
- Safe area: top (headerHeight + Spacing.xl), bottom (tabBarHeight + Spacing.xl)

**Components**: Avatar picker, list items with chevrons, destructive button styling for logout/delete

## 4. Color Palette

**Primary**: Deep Slate (#1E293B) - conveys professionalism, not playfulness
**Accent**: Strategic Amber (#F59E0B) - warm, decisive, memorable
**Background**: Soft Ivory (#FAFAF9) - reduces eye strain vs pure white
**Surface**: White (#FFFFFF)
**Surface Elevated**: White with shadow
**Text Primary**: Charcoal (#0F172A)
**Text Secondary**: Slate Gray (#64748B)
**Text Tertiary**: Light Slate (#94A3B8)
**Border**: Ghost Gray (#E2E8F0)
**Success**: Forest Green (#10B981)
**Error**: Professional Red (#EF4444)
**Pro Badge**: Deep Purple (#7C3AED)

## 5. Typography

**Primary Font**: Crimson Pro (serif, for headings) - editorial, confident
**Secondary Font**: Inter (sans-serif, for body/UI) - legible, modern

**Type Scale**:
- Display: Crimson Pro Bold 32pt
- H1: Crimson Pro SemiBold 24pt
- H2: Crimson Pro SemiBold 20pt
- H3: Inter SemiBold 16pt
- Body: Inter Regular 15pt
- Caption: Inter Regular 13pt
- Small: Inter Regular 11pt

## 6. Visual Design Principles

- Diagrams use accent color for primary nodes, slate for secondary
- Touchables: Use opacity feedback (0.6) instead of shadows for most buttons
- Floating buttons ONLY: shadowOffset (0,2), shadowOpacity 0.10, shadowRadius 2
- Cards: subtle border (#E2E8F0, 1px), no shadow unless elevated
- Icons: Feather icon set from @expo/vector-icons, 20-24pt
- Recording waveform: amber gradient
- Pro features: purple badge with lock icon

## 7. Assets to Generate

**icon.png** - App icon featuring abstract connected nodes (mind map style) in amber on slate background
WHERE USED: Device home screen

**splash-icon.png** - Simplified version of app icon for splash screen
WHERE USED: App launch

**empty-library.png** - Minimalist illustration of empty folder with subtle sparkle
WHERE USED: Library screen when no recordings exist

**onboarding-record.png** - Stylized microphone with sound waves
WHERE USED: Onboarding carousel slide 1

**onboarding-frameworks.png** - Abstract connected diagram nodes
WHERE USED: Onboarding carousel slide 2

**onboarding-export.png** - Document with checkmark
WHERE USED: Onboarding carousel slide 3

**framework-mindmap.png** - Preview illustration of mind map structure
WHERE USED: Frameworks browser card

**framework-fishbone.png** - Preview illustration of fishbone diagram
WHERE USED: Frameworks browser card

**framework-actionmap.png** - Preview illustration of action map
WHERE USED: Frameworks browser card

**default-avatar.png** - Professional abstract avatar (geometric pattern in brand colors)
WHERE USED: Account screen, user profile