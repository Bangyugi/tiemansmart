---
name: Tiệm Ăn Smart
colors:
  surface: '#f9f9ff'
  surface-dim: '#cfdaf2'
  surface-bright: '#f9f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f0f3ff'
  surface-container: '#e7eeff'
  surface-container-high: '#dee8ff'
  surface-container-highest: '#d8e3fb'
  on-surface: '#111c2d'
  on-surface-variant: '#3d4a42'
  inverse-surface: '#263143'
  inverse-on-surface: '#ecf1ff'
  outline: '#6d7a72'
  outline-variant: '#bccac0'
  surface-tint: '#006c4a'
  primary: '#006948'
  on-primary: '#ffffff'
  primary-container: '#00855d'
  on-primary-container: '#f5fff7'
  inverse-primary: '#68dba9'
  secondary: '#9d4300'
  on-secondary: '#ffffff'
  secondary-container: '#fd761a'
  on-secondary-container: '#5c2400'
  tertiary: '#9b3e3b'
  on-tertiary: '#ffffff'
  tertiary-container: '#ba5551'
  on-tertiary-container: '#fffbff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#85f8c4'
  primary-fixed-dim: '#68dba9'
  on-primary-fixed: '#002114'
  on-primary-fixed-variant: '#005137'
  secondary-fixed: '#ffdbca'
  secondary-fixed-dim: '#ffb690'
  on-secondary-fixed: '#341100'
  on-secondary-fixed-variant: '#783200'
  tertiary-fixed: '#ffdad7'
  tertiary-fixed-dim: '#ffb3ae'
  on-tertiary-fixed: '#410004'
  on-tertiary-fixed-variant: '#7f2928'
  background: '#f9f9ff'
  on-background: '#111c2d'
  surface-variant: '#d8e3fb'
typography:
  display-lg:
    fontFamily: Be Vietnam Pro
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Be Vietnam Pro
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.01em
  headline-lg-mobile:
    fontFamily: Be Vietnam Pro
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  headline-md:
    fontFamily: Be Vietnam Pro
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  body-lg:
    fontFamily: Be Vietnam Pro
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Be Vietnam Pro
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  label-md:
    fontFamily: Be Vietnam Pro
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
    letterSpacing: 0.01em
  label-sm:
    fontFamily: Be Vietnam Pro
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 4px
  container-max: 1280px
  gutter: 24px
  margin-mobile: 16px
  margin-desktop: 40px
---

## Brand & Style
The design system embodies a **Modern Minimalist** aesthetic, blending the efficiency of a SaaS platform with the appetizing appeal of high-end e-commerce. The target audience is office professionals who value health, speed, and a premium ordering experience. 

The visual narrative focuses on "Smart Freshness"—using expansive whitespace, airy layouts, and subtle depth to evoke a sense of calm and reliability. By utilizing a hybrid approach, the interface remains functional for complex meal-plan management while appearing inviting through high-quality food imagery and soft, tactile UI elements.

## Colors
The palette is centered on a clean **Slate-50** background to maintain a high-end, gallery-like feel for food photography. 

- **Primary (Emerald-600):** Represents vitality, fresh ingredients, and health. Used for primary actions and success states.
- **Secondary (Orange-500):** Stimulates appetite and provides a warm, energetic contrast for highlights and notifications.
- **Neutral (Slate-800):** Used for typography and iconography to ensure high legibility and a sophisticated, professional tone.
- **Surface:** Pure white (#FFFFFF) is used for cards and containers to pop against the slate background.

## Typography
**Be Vietnam Pro** is selected for its contemporary, friendly, and geometric characteristics. It scales elegantly from dense data views to large marketing headlines.

- **Headlines:** Use tighter letter-spacing and heavier weights to create a strong visual anchor for food titles and AI-generated meal suggestions.
- **Body:** Standardized at 16px for optimal readability in dish descriptions.
- **Labels:** Utilized for nutritional information and delivery status, often paired with a slightly increased font weight (Medium/SemiBold) to ensure clarity at smaller sizes.

## Layout & Spacing
This design system utilizes a **Bento Grid** philosophy for the dashboard and discovery pages. Content is organized into modular "cells" of varying sizes that adapt to the screen width.

- **Desktop:** A 12-column grid with 24px gutters. Bento cards should span 3, 4, 6, or 12 columns depending on content priority.
- **Mobile:** A single-column flow with 16px side margins. Horizontal scrolling "carousels" are used within the bento modules to preserve vertical space.
- **Rhythm:** An 8px linear scale (4, 8, 16, 24, 32, 48, 64) is used for all padding and margins to maintain strict mathematical harmony.

## Elevation & Depth
Depth is achieved through **Ultra-Soft Shadows** and **Tonal Layering** rather than heavy borders.

- **Bento Cards:** Use a background of white (#FFFFFF) with a shadow: `0 8px 30px rgba(0, 0, 0, 0.04)`. This creates a lifted, lightweight appearance that feels modern and unobtrusive.
- **Navigation:** The top navigation bar employs **Glassmorphism**, featuring a 80% white opacity with a `backdrop-blur-md` (12px-16px). This allows the colors of the bento grid to peek through as the user scrolls, maintaining context.
- **Modals & Overlays:** Higher elevation with a slightly more pronounced shadow (`0 20px 40px rgba(0, 0, 0, 0.08)`) to pull focus.

## Shapes
The shape language is generous and friendly, utilizing large corner radii to soften the industrial nature of "office" software.

- **Primary Container (Bento Cards):** Use `rounded-2xl` (1rem / 16px) for a soft, premium feel.
- **Secondary Elements (Buttons, Inputs):** Use `rounded-xl` (0.75rem / 12px) to provide a consistent but distinct hierarchy.
- **Interactive States:** Subtle scale-down transforms (98%) on press to enhance the tactile feel.

## Components
- **Buttons:** Primary buttons are Emerald-600 with white text. Ghost buttons use Slate-800 text with a Slate-100 hover state.
- **Inputs:** Minimalist design with a Slate-200 border that transforms to Emerald-600 on focus. Background is solid white or Slate-50.
- **Chips/Badges:** Used for dietary labels (e.g., "Vegan," "Keto"). High-saturation backgrounds at 10% opacity with full-saturation text.
- **Navigation:** Glassmorphic top-bar with thin-line **Lucide** icons. Icons are 20px with a 1.5px stroke width for a precise, "techy" look.
- **Cards:** Bento cards contain high-resolution food photography. The image should either fill the top half or be used as a full-bleed background with a dark gradient overlay for text legibility.
- **Skeleton States:** Use a pulsing Slate-100 to Slate-200 gradient to indicate loading, maintaining the grid's structure while data is fetched.
- **AI Feedback:** Use a subtle Orange-500 glow or sparkle icon to indicate AI-curated lunch recommendations.