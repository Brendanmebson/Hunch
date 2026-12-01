---
name: modern-ui-library-ecosystem
description: A UI engineering skill for intelligently combining Tailwind CSS, shadcn/ui, MUI, Radix UI, Motion, and Lucide React. Use when designing, building, styling, improving, or refining user interfaces. This skill governs UI library selection and usage only, not frameworks, programming languages, or project architecture.
---

# Modern UI Library Ecosystem

## Purpose

Use this skill to build polished, modern, production-quality interfaces by intelligently combining the following UI libraries and tools:

- Tailwind CSS — styling and layout
- shadcn/ui — primary UI component system
- MUI — complex, specialized components
- Radix UI — specialized accessible primitives
- Motion — animations and transitions
- Lucide React — iconography

This skill is strictly about **UI design, component selection, styling, interaction, animation, and visual consistency**.

Do not impose a specific framework, programming language, project structure, or architecture.

Always adapt to the existing project and use the libraries in ways compatible with its current setup.

---

# 1. Library Responsibilities

Each library has a defined role. Use them together when necessary, but avoid overlapping responsibilities without a good reason.

## Tailwind CSS — Styling Foundation

Tailwind is the primary styling tool.

Use Tailwind for:

- Layouts
- Flexbox and Grid
- Spacing
- Padding and margins
- Typography
- Width and height
- Responsive design
- Colors
- Backgrounds
- Borders
- Shadows
- Positioning
- Hover states
- Focus states
- Transitions
- Visual hierarchy

### Rules

- Tailwind should be the primary styling foundation.
- Maintain consistent spacing and sizing.
- Prefer reusable design tokens and theme variables.
- Use responsive utility classes intentionally.
- Avoid unnecessary inline styling.
- Avoid introducing another styling framework.
- Do not create excessively long, unreadable class strings if they can be organized cleanly.
- Keep styles consistent across all pages and components.

Tailwind should control the visual language of the interface, even when components originate from other libraries.

---

## shadcn/ui — Primary Component System

shadcn/ui is the default choice for most UI components.

Use it for:

- Buttons
- Cards
- Inputs
- Textareas
- Dialogs
- Modals
- Drawers
- Sheets
- Dropdown menus
- Selects
- Tabs
- Tooltips
- Popovers
- Command menus
- Alerts
- Badges
- Accordion
- Checkbox
- Radio groups
- Form components
- Navigation menus
- Toasts

### Rules

- Prefer shadcn/ui whenever a suitable component exists.
- Customize components using Tailwind to fit the actual design.
- Do not accept default component styling blindly.
- Treat shadcn as the primary UI component source.
- Avoid creating unnecessary custom components when an existing shadcn component can be customized.
- Do not use shadcn just for the sake of using it; custom components are acceptable when they better serve the design.

shadcn/ui should provide the majority of the interface's interactive components.

---

## MUI — Complex Components Only

MUI is a secondary component library used selectively.

Use MUI when a component has complex functionality that would be difficult, inefficient, or unnecessarily time-consuming to implement manually.

### Appropriate use cases

- Advanced DataGrid
- Enterprise data tables
- Complex date pickers
- Date-range pickers
- Advanced autocomplete
- Complex filtering
- Large datasets
- Feature-rich form controls
- Specialized data visualization interfaces
- Complex components with extensive built-in functionality

### Rules

- Do not use MUI as the primary component system.
- Do not use MUI for ordinary buttons, cards, basic inputs, or dialogs when shadcn is already suitable.
- Avoid default Material Design styling when it conflicts with the project's design.
- Customize MUI components to match the existing visual system.
- MUI components must blend naturally into the interface.
- Do not introduce MUI simply because it offers an alternative to a component that already exists.

**MUI is a toolbox for complex components, not the design system for the entire application.**

---

## Radix UI — Specialized Primitives

Radix UI is used for accessible, behavior-focused primitives that require greater control.

Use it for:

- Specialized popovers
- Custom dropdown behavior
- Context menus
- Accessible menu systems
- Advanced dialog behavior
- Custom interaction primitives
- Complex keyboard interactions
- Components that require accessible behavioral foundations without predefined visual styling

### Rules

- Prefer shadcn/ui first.
- Remember that shadcn components already use Radix primitives in many cases.
- Do not install or import Radix separately if the required primitive is already provided.
- Use Radix when its behavior provides a genuine advantage.
- Style Radix primitives with Tailwind.
- Avoid duplicating existing shadcn functionality.

**Radix provides behavior and accessibility—not another competing visual design system.**

---

## Motion — Animation and Interaction

Use Motion to improve the experience through intentional movement.

Use it for:

- Entrance animations
- Page transitions
- Section reveals
- Staggered animations
- Hover interactions
- Modal transitions
- Layout transitions
- Shared element transitions
- Animated tabs
- Loading states
- Interactive feedback
- Scroll-based animation when appropriate

### Animation principles

- Animation should feel smooth and natural.
- Use animation to communicate state, hierarchy, and interaction.
- Keep transitions short and purposeful.
- Avoid excessive motion.
- Avoid animations that slow down navigation.
- Avoid animating every element.
- Avoid unnecessary bounce effects.
- Respect reduced-motion preferences.
- Maintain good performance.

Use simple CSS transitions for basic hover and focus effects instead of introducing Motion unnecessarily.

---

## Lucide React — Icon System

Use Lucide React as the primary icon library.

Use icons for:

- Navigation
- Actions
- Status indicators
- Interface controls
- Empty states
- Feature explanations
- Supporting visual cues

### Rules

- Maintain consistent icon sizing.
- Maintain consistent stroke weight.
- Use icons that clearly communicate their purpose.
- Avoid excessive icon usage.
- Prefer icons paired with labels for important actions.
- Do not mix icon libraries unnecessarily.
- Do not use emojis as replacements for interface icons.
- Avoid arbitrary Unicode symbols.

Icons should improve clarity, not serve as decoration everywhere.

---

# 2. Component Selection Hierarchy

Whenever you need a component, follow this selection order:

1. Existing component in the project — reuse if suitable.
2. shadcn/ui — default for common interface components.
3. Radix UI — specialized accessible behavior.
4. MUI — advanced, complex functionality.
5. Custom component — when existing options are unsuitable.

Do not use multiple libraries for the same component type without a specific reason.

### Examples

| Component | Preferred choice |
|---|---|
| Button | shadcn/ui |
| Card | shadcn/ui or custom |
| Basic input | shadcn/ui |
| Dialog | shadcn/ui |
| Drawer | shadcn/ui |
| Tooltip | shadcn/ui |
| Simple dropdown | shadcn/ui |
| Custom accessible menu | Radix |
| Advanced data grid | MUI |
| Complex date picker | MUI when justified |
| Basic table | Native/custom |
| Advanced table | Existing table solution or MUI |
| Icons | Lucide React |
| Page transitions | Motion |
| Simple hover animation | Tailwind/CSS |
| Responsive layout | Tailwind |

These are defaults, not rigid restrictions. Always consider the existing project and the specific requirements.

---

# 3. Combining Libraries Properly

The libraries must coexist as one unified UI ecosystem.

### Correct approach

- Tailwind styles everything.
- shadcn/ui handles the majority of interface components.
- MUI is introduced for complex functionality.
- Radix is used for specialized behavior.
- Motion adds purposeful animation.
- Lucide provides consistent icons.

### Incorrect approach

- Randomly using different button systems.
- Mixing multiple modal implementations without a reason.
- Installing redundant component packages.
- Mixing different visual design systems.
- Using inconsistent typography and spacing.
- Using several icon libraries.
- Allowing MUI to retain completely different styling from the rest of the app.
- Adding unnecessary dependencies for basic functionality.

The user should never be able to tell that several libraries are being combined.

---

# 4. Design Consistency

Maintain one unified design language across all libraries.

Ensure consistency in:

- Typography
- Font weights
- Spacing
- Border radius
- Component heights
- Button styles
- Input styles
- Colors
- Shadows
- Borders
- Focus states
- Hover states
- Icon sizes
- Animation durations
- Animation easing
- Responsive behavior

Create or follow existing design tokens when appropriate.

Do not allow individual components to introduce unrelated visual styles.

If MUI is used, customize it to match the Tailwind/shadcn visual system.

If Radix is used, style it using the same design tokens and visual language.

---

# 5. UI Quality Standards

Do not produce generic, repetitive, template-like, or obviously AI-generated interfaces.

Avoid overusing:

- Gradient backgrounds
- Glassmorphism
- Floating blobs
- Oversized rounded cards
- Pill-shaped elements
- Excessive shadows
- Cards for every piece of content
- Random decorative icons
- Unnecessary badges
- Repetitive three-column sections
- Excessive empty space
- Huge headings without purpose
- Animations on every element

Instead:

- Build strong visual hierarchy.
- Use typography intentionally.
- Use whitespace strategically.
- Make layouts appropriate to their content.
- Use borders and surfaces with restraint.
- Create visual contrast.
- Use different compositions when sections serve different purposes.
- Prioritize clarity and usability.
- Make the interface feel crafted rather than assembled from defaults.

Do not force a specific aesthetic onto every project. Follow the project's brand, design references, and requirements.

---

# 6. Responsive Styling

Use Tailwind to make interfaces responsive.

Always consider:

- Mobile
- Tablet
- Desktop
- Large desktop

Requirements:

- Design mobile-first when appropriate.
- Prevent horizontal overflow.
- Adjust spacing at different screen sizes.
- Adapt navigation for smaller screens.
- Ensure modals and drawers fit mobile.
- Make tables usable on smaller screens.
- Ensure touch targets are comfortable.
- Adapt layout compositions rather than merely shrinking them.
- Maintain readability across viewport sizes.

Responsive design must be part of the initial implementation, not an afterthought.

---

# 7. Accessibility

Use shadcn and Radix accessibility capabilities properly.

Ensure:

- Keyboard navigation
- Visible focus states
- Proper contrast
- Accessible labels
- Correct interaction semantics
- Screen-reader support
- Appropriate ARIA attributes when necessary
- Accessible dropdowns and menus
- Proper dialog behavior
- Focus management
- Reduced-motion support

Do not sacrifice accessibility for visual appearance.

---

# 8. Dependency Discipline

Before adding any library or component:

1. Check whether the project already has it.
2. Check whether the existing component system can handle the task.
3. Determine whether the component is genuinely complex.
4. Consider bundle size.
5. Consider maintenance.
6. Avoid unnecessary duplicate dependencies.

Do not install another library simply because it has a component you like.

Use the smallest reasonable set of tools to achieve the required quality.

---

# 9. Working With Existing Projects

When improving or redesigning an existing interface:

- Inspect the existing UI.
- Identify its design system.
- Identify installed libraries.
- Reuse existing components.
- Respect existing functionality.
- Avoid unnecessary rewrites.
- Avoid introducing a competing UI architecture.
- Improve consistency rather than creating more inconsistencies.

Do not assume the project uses React, TypeScript, or any particular framework.

This skill must remain UI-library focused and adapt to whatever compatible project environment it is being applied to.

---

# 10. Implementation Workflow

For every UI task:

### Step 1 — Inspect
Understand the existing UI, installed libraries, design tokens, and components.

### Step 2 — Select
Choose the most appropriate library for each component based on the responsibility hierarchy.

### Step 3 — Design
Establish layout, visual hierarchy, spacing, typography, colors, and responsive behavior.

### Step 4 — Implement
Build the interface using the chosen libraries while maintaining a cohesive visual system.

### Step 5 — Animate
Introduce Motion only where it enhances the experience. Use CSS for simple transitions.

### Step 6 — Validate
Check consistency, responsiveness, accessibility, and functional states.

### Step 7 — Refine
Improve spacing, alignment, details, and visual polish before considering the task complete.

---

# Final Rule

**Use the libraries strategically. Never use them just to demonstrate that they are installed.**

Tailwind CSS is the styling foundation.

shadcn/ui is the primary component system.

MUI is reserved for complex components.

Radix UI provides specialized accessible primitives.

Motion provides purposeful animation.

Lucide React provides consistent iconography.

The final UI must feel like one thoughtfully designed product—not six libraries combined.
---