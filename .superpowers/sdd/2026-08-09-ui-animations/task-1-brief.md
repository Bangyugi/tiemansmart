# Task 1 Brief: Install Motion Dependency & Create PageTransition Component

## Instructions
1. Run `npm install motion` in `c:\Users\ADMIN\Desktop\tiemansmart`.
2. Create `src/components/PageTransition.tsx` with the exact code below:
```tsx
"use client";

import { motion } from "motion/react";

interface PageTransitionProps {
  children: React.ReactNode;
  className?: string;
}

export default function PageTransition({ children, className = "" }: PageTransitionProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.99 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.99 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
```
3. Verify that `motion` is added to `package.json` dependencies and `PageTransition.tsx` compiles cleanly without errors.
4. Commit: `git add package.json package-lock.json src/components/PageTransition.tsx && git commit -m "feat: install motion and create PageTransition component"`
5. Write the report to `c:\Users\ADMIN\Desktop\tiemansmart\.superpowers\sdd\2026-08-09-ui-animations\task-1-report.md`.
