# FitTrack — Simple Fitness Tracking Web Application

FitTrack is a simple, clean, responsive frontend fitness tracking web application built using standard web technologies. It provides personal workout tracking, fitness goal management, and dynamic exercise timing for individuals aiming to stay consistent.

---

## Features

- **User Registration**: Create an account with name, email, and password. Includes client-side input validation and duplicate check.
- **User Login**: Access personal fitness dashboard using registered credentials.
- **LocalStorage Authentication**: Lightweight frontend session persistence without requiring backend servers.
- **Personal Dashboard**: Real-time overview of completed workouts, total workout time, workout streak, active goals, and recent activities.
- **Workout Library**: Browse categorized routines (Strength, Cardio, Flexibility, Full Body) with difficulty levels and exercise steps.
- **Interactive Workout Timer**: Built-in stopwatch timer with Start, Pause, Resume, Reset, and step-by-step exercise progression.
- **Fitness Goals**: Create custom fitness targets, track incremental progress, update progress, and remove completed/unwanted goals.
- **Workout History**: Comprehensive log of finished workouts with date, category, duration, and deletion functionality.
- **User-Specific Data Isolation**: Isolated data management using user ID keys in LocalStorage (`fittrack_goals_<id>`, `fittrack_history_<id>`, `fittrack_stats_<id>`).
- **Dark/Light Mode**: Customizable UI theme toggle with automatic setting persistence.
- **Responsive Design**: Clean layout that adapts to desktops, laptops, tablets, and smartphones.

---

## Technologies Used

- **HTML5**: Semantic document structure
- **CSS3**: CSS Variables, Flexbox, CSS Grid, and responsive media queries
- **Vanilla JavaScript (ES6)**: Application state management, timer interval engine, and DOM manipulation
- **Browser LocalStorage**: Data persistence engine

---

## How to Run

1. Clone or download this project repository to your local computer.
2. Navigate to the `FitTrack` directory.
3. Double-click or open `login.html` (or `index.html`) in any modern web browser (Google Chrome, Mozilla Firefox, Microsoft Edge, Safari).
4. Register a new account or log in to explore the dashboard and start a workout!

---

## Important Security Note

> **Note**: This project uses Browser `LocalStorage` for demonstration and portfolio purposes. It is not suitable for production authentication or storing sensitive credentials. Passwords are stored in browser storage for frontend demonstration only.

---

## Future Improvements

- Backend authentication API (Node.js/Express or Python/Django)
- Relational database integration (PostgreSQL or MongoDB)
- Password hashing and encryption (Bcrypt/JWT authentication)
- Expanded user profile customization and avatar upload
- Visual progress charts and analytics
- Cloud data synchronization across multiple devices
- Personalized workout recommendation engine
