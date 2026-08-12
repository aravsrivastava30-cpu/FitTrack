/* ==========================================================================
   FitTrack - Core Application Logic (script.js)
   Handles Dashboard, Workouts Library, Timer Engine, Goals, History, Settings.
   ========================================================================== */

// --------------------------------------------------------------------------
// 1. Predefined Workout Library Data
// --------------------------------------------------------------------------
const workoutsData = [
    {
        id: 1,
        name: "Full Body Strength",
        category: "Strength",
        duration: 30,
        difficulty: "Beginner",
        description: "A simple full-body workout targeting core muscle groups.",
        exercises: [
            { name: "Squats", duration: 45 },
            { name: "Push-ups", duration: 45 },
            { name: "Lunges", duration: 45 },
            { name: "Plank Hold", duration: 45 }
        ]
    },
    {
        id: 2,
        name: "Upper Body Basics",
        category: "Strength",
        duration: 20,
        difficulty: "Intermediate",
        description: "Focus on chest, arms, shoulders, and upper back strength.",
        exercises: [
            { name: "Push-ups", duration: 45 },
            { name: "Dumbbell Rows", duration: 45 },
            { name: "Shoulder Press", duration: 45 },
            { name: "Bicep Curls", duration: 45 }
        ]
    },
    {
        id: 3,
        name: "Lower Body Basics",
        category: "Strength",
        duration: 25,
        difficulty: "Beginner",
        description: "Build leg, glute, and lower body stamina.",
        exercises: [
            { name: "Bodyweight Squats", duration: 45 },
            { name: "Walking Lunges", duration: 45 },
            { name: "Calf Raises", duration: 45 },
            { name: "Wall Sit", duration: 45 }
        ]
    },
    {
        id: 4,
        name: "Running Session",
        category: "Cardio",
        duration: 25,
        difficulty: "Intermediate",
        description: "Interval running session to build cardiovascular endurance.",
        exercises: [
            { name: "Warmup Walk", duration: 60 },
            { name: "High Knee Jog", duration: 90 },
            { name: "Moderate Pace Run", duration: 180 },
            { name: "Cool Down Walk", duration: 60 }
        ]
    },
    {
        id: 5,
        name: "Cycling Burn",
        category: "Cardio",
        duration: 30,
        difficulty: "Beginner",
        description: "Low-impact stationary or outdoor cycling routine.",
        exercises: [
            { name: "Light Pedal Warmup", duration: 60 },
            { name: "Moderate Speed Cycling", duration: 120 },
            { name: "Sprint Pedal", duration: 60 },
            { name: "Cool Down Pedal", duration: 60 }
        ]
    },
    {
        id: 6,
        name: "Jump Rope Express",
        category: "Cardio",
        duration: 15,
        difficulty: "Advanced",
        description: "High-intensity jump rope intervals for maximum calories.",
        exercises: [
            { name: "Basic Bounce", duration: 45 },
            { name: "High Knees Rope", duration: 45 },
            { name: "Double Unders", duration: 30 },
            { name: "Rest & Stretch", duration: 30 }
        ]
    },
    {
        id: 7,
        name: "Morning Stretch",
        category: "Flexibility",
        duration: 15,
        difficulty: "Beginner",
        description: "Gentle morning routine to mobility and awaken joints.",
        exercises: [
            { name: "Neck & Shoulder Rolls", duration: 30 },
            { name: "Cat-Cow Stretch", duration: 45 },
            { name: "Standing Forward Fold", duration: 45 },
            { name: "Child's Pose", duration: 45 }
        ]
    },
    {
        id: 8,
        name: "Full Body Stretch",
        category: "Flexibility",
        duration: 20,
        difficulty: "Beginner",
        description: "Relaxing full body stretch routine for recovery.",
        exercises: [
            { name: "Cobra Pose", duration: 45 },
            { name: "Downward Dog", duration: 45 },
            { name: "Seated Hamstring Stretch", duration: 45 },
            { name: "Torso Twist", duration: 45 }
        ]
    },
    {
        id: 9,
        name: "Beginner Full Body",
        category: "Full Body",
        duration: 30,
        difficulty: "Beginner",
        description: "Balanced introduction to fundamental fitness movements.",
        exercises: [
            { name: "Jumping Jacks", duration: 30 },
            { name: "Bodyweight Squats", duration: 30 },
            { name: "Knee Push-ups", duration: 30 },
            { name: "Glute Bridges", duration: 30 },
            { name: "Plank Hold", duration: 30 }
        ]
    },
    {
        id: 10,
        name: "Home Workout",
        category: "Full Body",
        duration: 25,
        difficulty: "Intermediate",
        description: "No-equipment home conditioning circuit.",
        exercises: [
            { name: "Burpees", duration: 30 },
            { name: "Mountain Climbers", duration: 45 },
            { name: "Squat Jumps", duration: 30 },
            { name: "Bicycle Crunches", duration: 45 }
        ]
    }
];

// --------------------------------------------------------------------------
// 2. Global State & Key Generators
// --------------------------------------------------------------------------
let currentUser = null;

// User-specific storage keys
function getGoalsKey() { return `fittrack_goals_${currentUser.id}`; }
function getHistoryKey() { return `fittrack_history_${currentUser.id}`; }
function getStatsKey() { return `fittrack_stats_${currentUser.id}`; }

// Timer state
let activeWorkout = null;
let currentExerciseIndex = 0;
let timeRemaining = 0;
let timerInterval = null;
let isTimerRunning = false;

// --------------------------------------------------------------------------
// 3. User Data Helpers (LocalStorage)
// --------------------------------------------------------------------------
function getUserStats() {
    const data = localStorage.getItem(getStatsKey());
    return data ? JSON.parse(data) : { completedCount: 0, totalMinutes: 0, streakDays: 0, lastWorkoutDate: null };
}

function saveUserStats(stats) {
    localStorage.setItem(getStatsKey(), JSON.stringify(stats));
}

function getUserGoals() {
    const data = localStorage.getItem(getGoalsKey());
    return data ? JSON.parse(data) : [];
}

function saveUserGoals(goals) {
    localStorage.setItem(getGoalsKey(), JSON.stringify(goals));
}

function getUserHistory() {
    const data = localStorage.getItem(getHistoryKey());
    return data ? JSON.parse(data) : [];
}

function saveUserHistory(history) {
    localStorage.setItem(getHistoryKey(), JSON.stringify(history));
}

// --------------------------------------------------------------------------
// 4. Initialization & Navigation Views
// --------------------------------------------------------------------------
document.addEventListener("DOMContentLoaded", function () {
    // Authenticate user session
    currentUser = checkAuthentication();
    if (!currentUser) return;

    // Apply saved theme
    initTheme();

    // Set welcome username
    document.getElementById("user-name-display").textContent = currentUser.name;
    document.getElementById("settings-name").textContent = currentUser.name;
    document.getElementById("settings-email").textContent = currentUser.email;

    // Mobile nav toggle
    const navToggleBtn = document.getElementById("nav-toggle-btn");
    const navMenu = document.getElementById("nav-menu");
    if (navToggleBtn && navMenu) {
        navToggleBtn.addEventListener("click", () => {
            navMenu.classList.toggle("show");
        });
    }

    // View Navigation Buttons
    const navButtons = document.querySelectorAll(".nav-link-btn");
    navButtons.forEach(btn => {
        btn.addEventListener("click", function () {
            const targetView = this.getAttribute("data-view");
            switchView(targetView);
            if (navMenu) navMenu.classList.remove("show");
        });
    });

    // Initial view render
    loadDashboard();
    renderWorkoutsLibrary("All");
    renderGoals();
    renderHistory();

    // Workouts Filter Tabs
    const filterTabs = document.querySelectorAll(".filter-tab");
    filterTabs.forEach(tab => {
        tab.addEventListener("click", function () {
            filterTabs.forEach(t => t.classList.remove("active"));
            this.classList.add("active");
            renderWorkoutsLibrary(this.getAttribute("data-category"));
        });
    });

    // Goal Form Submit
    const addGoalForm = document.getElementById("add-goal-form");
    if (addGoalForm) {
        addGoalForm.addEventListener("submit", handleAddGoal);
    }

    // Settings Clear Data button
    const clearDataBtn = document.getElementById("clear-data-btn");
    if (clearDataBtn) {
        clearDataBtn.addEventListener("click", showClearDataModal);
    }
});

/**
 * Switch between view containers
 * @param {string} viewName 
 */
function switchView(viewName) {
    const views = document.querySelectorAll(".view-section");
    views.forEach(v => v.classList.remove("active-view"));

    const target = document.getElementById(`${viewName}-view`);
    if (target) {
        target.classList.add("active-view");
    }

    // Update active nav button
    const navButtons = document.querySelectorAll(".nav-link-btn");
    navButtons.forEach(btn => {
        if (btn.getAttribute("data-view") === viewName) {
            btn.classList.add("active");
        } else {
            btn.classList.remove("active");
        }
    });

    // Re-render view specific content
    if (viewName === "dashboard") loadDashboard();
    if (viewName === "goals") renderGoals();
    if (viewName === "history") renderHistory();
}

// --------------------------------------------------------------------------
// 5. Dashboard Logic
// --------------------------------------------------------------------------
function loadDashboard() {
    const stats = getUserStats();
    const goals = getUserGoals();
    const history = getUserHistory();

    // Format total time
    let timeStr = `${stats.totalMinutes}m`;
    if (stats.totalMinutes >= 60) {
        const hrs = Math.floor(stats.totalMinutes / 60);
        const mins = stats.totalMinutes % 60;
        timeStr = `${hrs}h ${mins}m`;
    }

    // Count active goals (uncompleted goals)
    const activeGoalsCount = goals.filter(g => {
        const isReduction = (g.initial && g.initial > g.target) || (g.current > g.target);
        return isReduction ? (g.current > g.target) : (g.current < g.target);
    }).length;

    // Update stat cards
    document.getElementById("stat-completed").textContent = stats.completedCount;
    document.getElementById("stat-time").textContent = timeStr;
    document.getElementById("stat-streak").textContent = `${stats.streakDays} days`;
    document.getElementById("stat-goals").textContent = activeGoalsCount;

    // Render Recent Activity (latest 3 workouts)
    const recentContainer = document.getElementById("recent-activity-list");
    if (!recentContainer) return;

    if (history.length === 0) {
        recentContainer.innerHTML = `<div class="empty-state">No completed workouts yet. Start your first workout today!</div>`;
        return;
    }

    const recent = history.slice(0, 3);
    recentContainer.innerHTML = recent.map(item => `
        <div class="workout-card" style="margin-bottom: 12px;">
            <div class="workout-card-header">
                <span class="workout-badge">${item.category}</span>
                <div class="workout-title">${escapeHtml(item.workoutName)}</div>
                <div class="workout-meta">Duration: ${item.duration} min | Completed on ${item.date}</div>
            </div>
        </div>
    `).join("");
}

// --------------------------------------------------------------------------
// 6. Workouts Library & Details
// --------------------------------------------------------------------------
function renderWorkoutsLibrary(category = "All") {
    const container = document.getElementById("workouts-container");
    if (!container) return;

    const filtered = (category === "All") 
        ? workoutsData 
        : workoutsData.filter(w => w.category.toLowerCase() === category.toLowerCase());

    if (filtered.length === 0) {
        container.innerHTML = `<div class="empty-state">No workouts found in this category.</div>`;
        return;
    }

    container.innerHTML = filtered.map(workout => `
        <div class="workout-card">
            <div>
                <span class="workout-badge">${workout.category}</span>
                <h3 class="workout-title">${escapeHtml(workout.name)}</h3>
                <div class="workout-meta">${workout.duration} mins • ${workout.difficulty}</div>
                <p class="workout-description">${escapeHtml(workout.description)}</p>
            </div>
            <button class="btn btn-primary" onclick="prepareWorkout(${workout.id})">Start Workout</button>
        </div>
    `).join("");
}

/**
 * Open workout timer view and load workout details
 * @param {number} workoutId 
 */
function prepareWorkout(workoutId) {
    const workout = workoutsData.find(w => w.id === workoutId);
    if (!workout) return;

    activeWorkout = workout;
    currentExerciseIndex = 0;
    timeRemaining = activeWorkout.exercises[0].duration;
    isTimerRunning = false;
    clearInterval(timerInterval);

    // Render timer view UI
    document.getElementById("timer-workout-title").textContent = activeWorkout.name;
    document.getElementById("timer-workout-meta").textContent = `${activeWorkout.category} • ${activeWorkout.duration} minutes total • ${activeWorkout.difficulty}`;

    updateTimerDisplayUI();
    renderExerciseChecklist();

    switchView("workout-timer");
}

function updateTimerDisplayUI() {
    if (!activeWorkout) return;

    const currentExercise = activeWorkout.exercises[currentExerciseIndex];
    document.getElementById("timer-exercise-name").textContent = currentExercise.name;
    document.getElementById("timer-exercise-step").textContent = `Exercise ${currentExerciseIndex + 1} of ${activeWorkout.exercises.length}`;

    const minutes = Math.floor(timeRemaining / 60);
    const seconds = timeRemaining % 60;
    const formatted = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    document.getElementById("timer-display").textContent = formatted;

    // Update play/pause button text
    const startBtn = document.getElementById("timer-start-btn");
    if (startBtn) {
        startBtn.textContent = isTimerRunning ? "Pause" : "Start";
        startBtn.className = isTimerRunning ? "btn btn-warning" : "btn btn-success";
    }

    // Highlight current exercise item
    const items = document.querySelectorAll(".exercise-item");
    items.forEach((item, idx) => {
        if (idx === currentExerciseIndex) {
            item.classList.add("current-step");
        } else {
            item.classList.remove("current-step");
        }
    });
}

function renderExerciseChecklist() {
    const container = document.getElementById("exercise-checklist");
    if (!container || !activeWorkout) return;

    container.innerHTML = activeWorkout.exercises.map((ex, idx) => `
        <div class="exercise-item ${idx === currentExerciseIndex ? 'current-step' : ''}">
            <span>${idx + 1}. ${escapeHtml(ex.name)}</span>
            <span>${ex.duration}s</span>
        </div>
    `).join("");
}

// --------------------------------------------------------------------------
// 7. Workout Timer Engine Controls
// --------------------------------------------------------------------------
function toggleTimer() {
    if (!activeWorkout) return;

    if (isTimerRunning) {
        // Pause timer
        clearInterval(timerInterval);
        isTimerRunning = false;
        updateTimerDisplayUI();
    } else {
        // Start/Resume timer
        isTimerRunning = true;
        updateTimerDisplayUI();
        timerInterval = setInterval(() => {
            if (timeRemaining > 0) {
                timeRemaining--;
                updateTimerDisplayUI();
            } else {
                // Exercise finished -> Move to next
                nextExercise();
            }
        }, 1000);
    }
}

function resetTimer() {
    clearInterval(timerInterval);
    isTimerRunning = false;
    if (activeWorkout) {
        timeRemaining = activeWorkout.exercises[currentExerciseIndex].duration;
    }
    updateTimerDisplayUI();
}

function nextExercise() {
    clearInterval(timerInterval);
    isTimerRunning = false;

    if (currentExerciseIndex < activeWorkout.exercises.length - 1) {
        currentExerciseIndex++;
        timeRemaining = activeWorkout.exercises[currentExerciseIndex].duration;
        updateTimerDisplayUI();
    } else {
        // All exercises complete
        completeWorkout();
    }
}

/**
 * Handle Workout Completion
 */
function completeWorkout() {
    clearInterval(timerInterval);
    isTimerRunning = false;

    if (!activeWorkout) return;

    // Update Stats
    const stats = getUserStats();
    stats.completedCount += 1;
    stats.totalMinutes += activeWorkout.duration;

    // Calculate streak
    const todayStr = new Date().toISOString().split("T")[0];
    if (stats.lastWorkoutDate) {
        const lastDate = new Date(stats.lastWorkoutDate);
        const todayDate = new Date(todayStr);
        const diffDays = Math.round((todayDate - lastDate) / (1000 * 60 * 60 * 24));

        if (diffDays === 1) {
            stats.streakDays += 1;
        } else if (diffDays > 1) {
            stats.streakDays = 1;
        }
        // If diffDays === 0 (already completed workout today), keep existing streak
    } else {
        stats.streakDays = 1;
    }
    stats.lastWorkoutDate = todayStr;
    saveUserStats(stats);

    // Save to History
    const history = getUserHistory();
    const formattedDate = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    const newHistoryEntry = {
        id: Date.now(),
        workoutName: activeWorkout.name,
        category: activeWorkout.category,
        duration: activeWorkout.duration,
        date: formattedDate
    };
    history.unshift(newHistoryEntry);
    saveUserHistory(history);

    // Show completion alert modal
    alert(`🎉 Workout Complete!\n\nGreat job finishing ${activeWorkout.name}!`);

    // Reset active state & navigate to history
    activeWorkout = null;
    switchView("history");
}

// --------------------------------------------------------------------------
// 8. Goals CRUD Operations
// --------------------------------------------------------------------------
function renderGoals() {
    const goalsContainer = document.getElementById("goals-list");
    if (!goalsContainer) return;

    const goals = getUserGoals();

    if (goals.length === 0) {
        goalsContainer.innerHTML = `<div class="empty-state">No goals created yet. Use the form to set a fitness goal!</div>`;
        return;
    }

    goalsContainer.innerHTML = goals.map(goal => {
        // Detect if this is a reduction/weight loss goal (where initial or current is greater than target)
        const isReduction = (goal.initial && goal.initial > goal.target) || (goal.current > goal.target);
        
        let isCompleted = false;
        let percent = 0;
        let progressText = '';
        let statusBadgeHtml = '';

        if (isReduction) {
            if (goal.current <= goal.target) {
                isCompleted = true;
                percent = 100;
                progressText = `${goal.current} / ${goal.target} (100%)`;
                statusBadgeHtml = `<span class="workout-badge" style="background-color: #ecfdf5; color: #059669; margin-left: 8px; font-weight: 700;">✓ COMPLETED</span>`;
            } else {
                isCompleted = false;
                const extra = goal.current - goal.target;
                percent = Math.max(5, Math.min(100, Math.round((goal.target / goal.current) * 100)));
                progressText = `${goal.current} / ${goal.target} (+${extra} extra)`;
                statusBadgeHtml = `<span class="workout-badge" style="background-color: #fef3c7; color: #b45309; margin-left: 8px; font-weight: 700;">+${extra} EXTRA</span>`;
            }
        } else {
            if (goal.current >= goal.target) {
                isCompleted = true;
                percent = 100;
                progressText = `${goal.current} / ${goal.target} (100%)`;
                statusBadgeHtml = `<span class="workout-badge" style="background-color: #ecfdf5; color: #059669; margin-left: 8px; font-weight: 700;">✓ COMPLETED</span>`;
            } else {
                isCompleted = false;
                percent = Math.min(100, Math.round((goal.current / goal.target) * 100));
                progressText = `${goal.current} / ${goal.target} (${percent}%)`;
                statusBadgeHtml = '';
            }
        }

        return `
            <div class="goal-card ${isCompleted ? 'completed-card' : ''}">
                <div class="goal-header">
                    <div>
                        <span class="goal-title">${escapeHtml(goal.title)}</span>
                        ${statusBadgeHtml}
                    </div>
                    <span class="progress-text">${progressText}</span>
                </div>
                <div class="progress-bar-container">
                    <div class="progress-bar-fill" style="width: ${percent}%; ${isCompleted ? 'background-color: var(--success-color);' : (isReduction ? 'background-color: #f59e0b;' : '')}"></div>
                </div>
                <div class="goal-actions">
                    <button class="btn btn-success btn-sm" onclick="addGoalProgress(${goal.id})">+ Add</button>
                    <button class="btn btn-warning btn-sm" onclick="subtractGoalProgress(${goal.id})">- Subtract</button>
                    <button class="btn btn-danger btn-sm" onclick="cancelGoal(${goal.id})">Cancel</button>
                </div>
            </div>
        `;
    }).join("");
}

function handleAddGoal(e) {
    e.preventDefault();

    const titleInput = document.getElementById("goal-title");
    const targetInput = document.getElementById("goal-target");
    const currentInput = document.getElementById("goal-current");

    const title = titleInput.value.trim();
    const target = parseInt(targetInput.value, 10);
    const current = parseInt(currentInput.value, 10) || 0;

    if (!title || isNaN(target) || target <= 0) {
        alert("Please enter a valid goal name and positive target value.");
        return;
    }

    const goals = getUserGoals();
    const newGoal = {
        id: Date.now(),
        title: title,
        target: target,
        current: current,
        initial: current
    };

    goals.push(newGoal);
    saveUserGoals(goals);

    // Clear form inputs
    titleInput.value = "";
    targetInput.value = "";
    currentInput.value = "0";

    renderGoals();
    loadDashboard();
}

/**
 * Add a custom specified number to goal's current progress
 * @param {number} goalId 
 */
function addGoalProgress(goalId) {
    const goals = getUserGoals();
    const goal = goals.find(g => g.id === goalId);
    if (!goal) return;

    const amountStr = prompt(`Enter amount to ADD to current progress for "${goal.title}":`, "1");
    if (amountStr !== null) {
        const amount = parseInt(amountStr, 10);
        if (!isNaN(amount) && amount > 0) {
            const wasCompleted = (goal.initial && goal.initial > goal.target) ? (goal.current <= goal.target) : (goal.current >= goal.target);
            goal.current += amount;
            saveUserGoals(goals);
            renderGoals();
            loadDashboard();

            const isReduction = (goal.initial && goal.initial > goal.target) || (goal.current > goal.target);
            const nowCompleted = isReduction ? (goal.current <= goal.target) : (goal.current >= goal.target);

            if (!wasCompleted && nowCompleted) {
                alert(`🎉 Goal Completed!\n\nCongratulations on completing your goal "${goal.title}"!`);
            }
        } else if (isNaN(amount) || amount <= 0) {
            alert("Please enter a valid positive number to add.");
        }
    }
}

/**
 * Subtract a custom specified number from goal's current progress
 * @param {number} goalId 
 */
function subtractGoalProgress(goalId) {
    const goals = getUserGoals();
    const goal = goals.find(g => g.id === goalId);
    if (!goal) return;

    const amountStr = prompt(`Enter amount to SUBTRACT from current progress for "${goal.title}":`, "1");
    if (amountStr !== null) {
        const amount = parseInt(amountStr, 10);
        if (!isNaN(amount) && amount > 0) {
            const wasCompleted = (goal.initial && goal.initial > goal.target) ? (goal.current <= goal.target) : (goal.current >= goal.target);
            goal.current = Math.max(0, goal.current - amount);
            saveUserGoals(goals);
            renderGoals();
            loadDashboard();

            const isReduction = (goal.initial && goal.initial > goal.target) || (goal.current > goal.target);
            const nowCompleted = isReduction ? (goal.current <= goal.target) : (goal.current >= goal.target);

            if (!wasCompleted && nowCompleted) {
                alert(`🎉 Goal Completed!\n\nCongratulations on completing your goal "${goal.title}"!`);
            }
        } else if (isNaN(amount) || amount <= 0) {
            alert("Please enter a valid positive number to subtract.");
        }
    }
}

/**
 * Cancel and delete a fitness goal
 * @param {number} goalId 
 */
function cancelGoal(goalId) {
    if (!confirm("Are you sure you want to cancel and remove this goal?")) return;

    let goals = getUserGoals();
    goals = goals.filter(g => g.id !== goalId);
    saveUserGoals(goals);
    renderGoals();
    loadDashboard();
}

// --------------------------------------------------------------------------
// 9. History Table & Deletion
// --------------------------------------------------------------------------
function renderHistory() {
    const tableBody = document.getElementById("history-table-body");
    if (!tableBody) return;

    const history = getUserHistory();

    if (history.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="4" class="empty-state">No workout history recorded yet.</td></tr>`;
        return;
    }

    tableBody.innerHTML = history.map(item => `
        <tr>
            <td><strong>${escapeHtml(item.workoutName)}</strong></td>
            <td>${item.duration} min</td>
            <td>${item.date}</td>
            <td>
                <button class="btn btn-danger btn-sm" onclick="deleteHistoryItem(${item.id})">Delete</button>
            </td>
        </tr>
    `).join("");
}

function deleteHistoryItem(itemId) {
    if (!confirm("Are you sure you want to delete this history log?")) return;

    let history = getUserHistory();
    history = history.filter(h => h.id !== itemId);
    saveUserHistory(history);
    renderHistory();
    loadDashboard();
}

// --------------------------------------------------------------------------
// 10. Settings & Theme Management
// --------------------------------------------------------------------------
function initTheme() {
    const savedTheme = localStorage.getItem("fittrack_theme");
    const themeSelect = document.getElementById("theme-select");

    if (savedTheme === "dark") {
        document.body.classList.add("dark-theme");
        if (themeSelect) themeSelect.value = "dark";
    } else {
        document.body.classList.remove("dark-theme");
        if (themeSelect) themeSelect.value = "light";
    }

    if (themeSelect) {
        themeSelect.addEventListener("change", function () {
            if (this.value === "dark") {
                document.body.classList.add("dark-theme");
                localStorage.setItem("fittrack_theme", "dark");
            } else {
                document.body.classList.remove("dark-theme");
                localStorage.setItem("fittrack_theme", "light");
            }
        });
    }
}

function showClearDataModal() {
    const modal = document.getElementById("clear-data-modal");
    if (modal) {
        modal.classList.add("active");
    }
}

function closeClearDataModal() {
    const modal = document.getElementById("clear-data-modal");
    if (modal) {
        modal.classList.remove("active");
    }
}

function confirmClearData() {
    // Clear user-specific LocalStorage entries
    localStorage.removeItem(getGoalsKey());
    localStorage.removeItem(getHistoryKey());
    localStorage.removeItem(getStatsKey());

    closeClearDataModal();
    alert("All your workout data and goals have been cleared.");
    
    // Refresh active views
    loadDashboard();
    renderGoals();
    renderHistory();
}

// Helper to escape HTML characters in dynamic strings
function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>"']/g, function (match) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return map[match];
    });
}
