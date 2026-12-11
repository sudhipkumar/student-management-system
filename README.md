# Student Portal (Student Management System)

A responsive Student Portal built with HTML, CSS, and vanilla JavaScript that loads a list of 100 students and provides instant search and sorting features.

**Live Deployment:** [https://student-management-portal-project..netlify.app/](https://student-management-portal-project..netlify.app/)

## Features

- **Dynamic Data Rendering:** Loads student records (`ID`, `Name` with avatar, `Gender`, `Class`, `Marks`, `Passing` status, and `Email`) and renders them cleanly in a responsive table.
- **Search:** Filters students in real time or on button click by matching first name, last name, or email (case-insensitive).
- **Sorting & Filtering Controls:**
  - **Sort A→Z:** Sorts students alphabetically by full name (ascending).
  - **Sort Z→A:** Sorts students alphabetically by full name (descending).
  - **Sort By Marks:** Sorts students by marks.
  - **Sort By Passing:** Filters and displays passing students.
  - **Sort By Class:** Sorts students by class.
  - **Sort By Gender:** Displays two separate tables—one for **Female** students and one for **Male** students—stacked vertically.

## Project Structure

- `index.html` - Page markup, search bar, sort buttons, and table structure.
- `style.css` - Styling and responsive layout for desktop, tablet, and mobile screens.
- `script.js` - Data fetching, search filtering, sorting logic, and DOM rendering.

## How to Run Locally

1. Clone or download the repository files (`index.html`, `style.css`, `script.js`) into the same folder.
2. Open `index.html` in a browser or run a local development server (such as **VS Code Live Server**).
