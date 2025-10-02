# Design Guidelines for Resume Analysis Tool

## Design Approach
**Utility-Focused Design System Approach**: Since this is a productivity tool for resume analysis, we'll use a clean, professional design system prioritizing functionality and trust. Drawing inspiration from platforms like Linear and Notion for their clean, efficient interfaces.

## Core Design Elements

### Color Palette
**Light Mode:**
- Primary: 236 93% 7% (deep navy for trust and professionalism)
- Secondary: 215 25% 27% (muted blue-gray)
- Background: 0 0% 98% (soft white)
- Surface: 0 0% 100% (pure white for cards/panels)
- Success: 142 76% 36% (professional green for positive results)
- Warning: 38 92% 50% (amber for attention states)
- Text Primary: 220 13% 18% (dark charcoal)

**Dark Mode:**
- Primary: 236 93% 85% (light blue maintaining brand)
- Secondary: 215 25% 65% (lighter blue-gray)
- Background: 222 84% 5% (deep dark blue)
- Surface: 215 28% 9% (elevated dark surface)
- Success: 142 76% 64% (adjusted green for dark mode)
- Warning: 38 92% 65% (adjusted amber)
- Text Primary: 210 40% 95% (near white)

### Typography
- **Primary Font**: Inter via Google Fonts CDN
- **Headings**: Font weights 600-700, sizes from text-lg to text-3xl
- **Body Text**: Font weight 400-500, primarily text-sm and text-base
- **Code/Technical**: JetBrains Mono for technical elements

### Layout System
**Spacing Primitives**: Use Tailwind units of 2, 4, 6, and 8 consistently
- Micro spacing: p-2, m-2 for tight layouts
- Standard spacing: p-4, m-4 for general use
- Section spacing: p-6, m-6 for card interiors
- Large spacing: p-8, m-8 for major layout separation

### Component Library

**Upload Interface:**
- Large drag-and-drop zone with dashed border and upload icon
- File validation messaging with clear error states
- Progress indicators during upload processing
- Clean file preview with remove option

**Analysis Results:**
- Card-based layout for different analysis sections
- Progress bars for skill match percentages
- Clean data tables for keyword analysis
- Highlighted text showing matched skills
- Professional download/export buttons

**Navigation & Structure:**
- Simple header with tool branding
- Minimal navigation focusing on core workflow
- Clear step indicators (Upload → Analyze → Results)
- Subtle shadows and borders for depth

**Form Elements:**
- Consistent input styling with focus states
- Professional button designs with loading states
- Clean checkbox and radio button styling
- Proper field validation and error messaging

### Visual Hierarchy
- Use consistent spacing and typography scales
- Employ subtle shadows for card elevation
- Maintain high contrast for accessibility
- Use color strategically for status indication only

### Interactions
- Minimal animations: subtle hover states and loading spinners only
- Focus on instant feedback for user actions
- Professional micro-interactions for file upload states
- Smooth transitions between analysis steps

This design creates a trustworthy, efficient tool that professionals will feel confident using for resume analysis while maintaining modern web standards.