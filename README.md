# GPA & CGPA Calculator

A browser-based academic planner built with HTML, CSS and JavaScript. Calculate a semester GPA, track your cumulative CGPA and explore possible future grades.

## Getting started

Clone or download this repository and open `index.html` in a modern browser. No package installation or backend is required.

## How to use

1. Replace the sample subjects with your own courses, credits and grades.
2. Check the semester GPA and select **Save Semester to CGPA** once for each completed semester.
3. Review the saved semesters and running CGPA. Remove any duplicate or incorrect entries from the history.
4. Enable **What If Mode** and add future semesters to estimate your graduation CGPA.

## Calculation and grading

The calculator uses credit-weighted averages. GPA is the sum of (credits × grade points) divided by total semester credits. CGPA is the sum of (semester GPA × semester credits) divided by total saved credits.

For example, a 4-credit course with A (8 points) and a 3-credit course with O (10 points) produce (4 × 8 + 3 × 10) / 7 = **8.86**.

The built-in grading scale is O = 10, A+ = 9, A = 8, B+ = 7, B = 6, C = 5 and F = 0. Confirm that this scale matches your institution's rules before relying on the result.

## Data storage

Saved semester GPA and credit totals are kept in the browser's local storage. They are specific to that browser and origin. Future simulations are temporary. Clearing browser data or using **Clear History** removes saved history.
