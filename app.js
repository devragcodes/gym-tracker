// Iron Log stores one workout per local calendar day in this browser.
const STORAGE_KEY = "iron-log-workouts-v1";

const form = document.querySelector("#exercise-form");
const nameInput = document.querySelector("#exercise-name");
const setsInput = document.querySelector("#sets");
const repsInput = document.querySelector("#reps");
const weightInput = document.querySelector("#weight");
const exerciseList = document.querySelector("#exercise-list");
const emptyState = document.querySelector("#empty-state");
const exerciseTotal = document.querySelector("#exercise-total");
const setTotal = document.querySelector("#set-total");
const clearButton = document.querySelector("#clear-today");
const todayDate = document.querySelector("#today-date");
const volumeTotal = document.querySelector("#volume-total");
const volumeProgressWrap = document.querySelector("#volume-progress-wrap");
const volumeProgress = document.querySelector("#volume-progress");
const volumeProgressFill = document.querySelector("#volume-progress-fill");
const volumeProgressLabel = document.querySelector("#volume-progress-label");
const motivationalLine = document.querySelector("#motivational-line");
const volumeMilestone = 5000;
const motivationalLines = [
  "Every strong session starts with showing up.",
  "Small steps. Stronger you.",
  "You don't have to be perfect. Just get moving.",
  "Today's effort is tomorrow's strength.",
  "One rep at a time. You've got this."
];
const homeExerciseTotal = document.querySelector("#home-exercise-total");
const homeSetTotal = document.querySelector("#home-set-total");
const homeVolumeTotal = document.querySelector("#home-volume-total");

// Use a local date key so entries roll over at the user's local midnight.
function getTodayKey() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// Read saved workouts safely. If storage is unavailable or corrupted, start empty.
function readWorkouts() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    return saved && typeof saved === "object" && !Array.isArray(saved) ? saved : {};
  } catch (error) {
    return {};
  }
}

let workouts = readWorkouts();
const todayKey = getTodayKey();

// Update localStorage whenever today's list changes.
function saveWorkouts() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(workouts));
}

// Format today's date in a friendly way at the top of the page.
todayDate.textContent = new Intl.DateTimeFormat(undefined, {
  weekday: "short", month: "short", day: "numeric"
}).format(new Date());
document.querySelector("#home-today-date").textContent = todayDate.textContent;
motivationalLine.textContent = motivationalLines[Math.floor(Math.random() * motivationalLines.length)];

// Quick picks fill the name field and leave focus there for fast entry.
document.querySelectorAll(".exercise-chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    nameInput.value = chip.textContent;
    nameInput.focus();
  });
});

function formatNumber(value) {
  return new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 }).format(value);
}

function getExerciseVolume(exercise) {
  return Number(exercise.sets) * Number(exercise.reps) * Number(exercise.weight);
}

// Fade a card away before removing its entry and refreshing the summary.
function deleteExercise(exerciseId, card) {
  card.classList.add("is-removing");
  card.addEventListener("animationend", () => {
    const exercises = workouts[todayKey] || [];
    const index = exercises.findIndex((exercise) => exercise.id === exerciseId);
    if (index !== -1) exercises.splice(index, 1);
    saveWorkouts();
    renderWorkout();
  }, { once: true });
}

// Render cards and the summary from the current saved data.
function renderWorkout() {
  const exercises = Array.isArray(workouts[todayKey]) ? workouts[todayKey] : [];
  exerciseList.replaceChildren();

  exercises.forEach((exercise, index) => {
    const card = document.createElement("article");
    card.className = "exercise-card";

    const info = document.createElement("div");
    info.className = "exercise-info";

    const title = document.createElement("h3");
    title.className = "exercise-name";
    title.textContent = exercise.name;

    const details = document.createElement("div");
    details.className = "exercise-details";

    const volume = document.createElement("span");
    const setRepStrong = document.createElement("strong");
    setRepStrong.textContent = `${exercise.sets} × ${exercise.reps}`;
    volume.append(setRepStrong, document.createTextNode(" reps"));
    const weight = document.createElement("span");
    const weightStrong = document.createElement("strong");
    weightStrong.textContent = `${formatNumber(Number(exercise.weight))} kg`;
    weight.append(weightStrong);
    details.append(volume, weight);
    info.append(title, details);

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-button";
    deleteButton.type = "button";
    deleteButton.textContent = "×";
    deleteButton.setAttribute("aria-label", `Delete ${exercise.name}`);
    deleteButton.addEventListener("click", () => deleteExercise(exercise.id, card));

    card.append(info, deleteButton);
    exerciseList.append(card);
  });

  exerciseTotal.textContent = String(exercises.length);
  setTotal.textContent = String(exercises.reduce((sum, exercise) => sum + Number(exercise.sets), 0));
  const totalVolume = exercises.reduce((sum, exercise) => sum + getExerciseVolume(exercise), 0);
  volumeTotal.textContent = formatNumber(totalVolume);
  volumeProgressLabel.textContent = `${formatNumber(totalVolume)} kg`;
  volumeProgressFill.style.width = `${Math.min((totalVolume / volumeMilestone) * 100, 100)}%`;
  volumeProgress.setAttribute("aria-valuenow", String(Math.min(Math.round(totalVolume), volumeMilestone)));
  volumeProgressWrap.hidden = exercises.length === 0;
  emptyState.hidden = exercises.length > 0;
  clearButton.disabled = exercises.length === 0;
  renderHomeSummary(exercises);
}

// Keep the welcome page summary in sync with the current workout.
function renderHomeSummary(exercises = workouts[todayKey] || []) {
  const safeExercises = Array.isArray(exercises) ? exercises : [];
  homeExerciseTotal.textContent = String(safeExercises.length);
  homeSetTotal.textContent = String(safeExercises.reduce((sum, exercise) => sum + Number(exercise.sets), 0));
  homeVolumeTotal.textContent = formatNumber(safeExercises.reduce((sum, exercise) => sum + getExerciseVolume(exercise), 0));
}

// Add a new exercise after the browser's required and range checks pass.
form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;

  const exercise = {
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    name: nameInput.value.trim(),
    sets: Number(setsInput.value),
    reps: Number(repsInput.value),
    weight: Number(weightInput.value)
  };

  if (!exercise.name) {
    nameInput.setCustomValidity("Enter an exercise name.");
    nameInput.reportValidity();
    nameInput.setCustomValidity("");
    return;
  }

  workouts[todayKey] ??= [];
  workouts[todayKey].push(exercise);
  saveWorkouts();
  renderWorkout();
  form.reset();
  nameInput.focus();
});

// Ask before clearing every exercise logged for today.
clearButton.addEventListener("click", () => {
  if (!workouts[todayKey]?.length) return;
  if (window.confirm("Clear all exercises from today's workout?")) {
    // Clear removes the whole session immediately; the confirmation protects against mistakes.
    workouts[todayKey] = [];
    saveWorkouts();
    renderWorkout();
  }
});

// Switch between the three app pages without reloading or changing saved data.
const pages = [...document.querySelectorAll(".page")];
const navTabs = [...document.querySelectorAll(".nav-tab")];
function showPage(pageName) {
  pages.forEach((page) => {
    const isCurrent = page.id === `page-${pageName}`;
    page.hidden = !isCurrent;
    page.classList.toggle("active", isCurrent);
  });
  navTabs.forEach((tab) => {
    const isCurrent = tab.dataset.page === pageName;
    tab.classList.toggle("is-active", isCurrent);
    if (isCurrent) tab.setAttribute("aria-current", "page");
    else tab.removeAttribute("aria-current");
  });
  const currentIndex = navTabs.findIndex((tab) => tab.dataset.page === pageName);
  document.querySelector(".main-nav").style.setProperty("--tab-index", String(Math.max(currentIndex, 0)));
  window.scrollTo({ top: 0, behavior: "smooth" });
}
navTabs.forEach((tab) => tab.addEventListener("click", () => showPage(tab.dataset.page)));
document.querySelectorAll("[data-go]").forEach((button) => button.addEventListener("click", () => showPage(button.dataset.go)));

// A small interval rest timer. Audio is created only after the user starts it.
const timerDisplay = document.querySelector("#timer-display");
const timerStart = document.querySelector("#timer-start");
const timerReset = document.querySelector("#timer-reset");
const timerStatus = document.querySelector("#timer-status");
let timerPreset = 60;
let timerRemaining = timerPreset;
let timerInterval = null;
let audioContext = null;
function paintTimer() {
  const minutes = String(Math.floor(timerRemaining / 60)).padStart(2, "0");
  const seconds = String(timerRemaining % 60).padStart(2, "0");
  timerDisplay.textContent = `${minutes}:${seconds}`;
}
function stopTimer() {
  window.clearInterval(timerInterval);
  timerInterval = null;
  timerStart.textContent = "Start";
}
function beepWhenDone() {
  try {
    audioContext ??= new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.frequency.value = 660;
    gain.gain.value = 0.12;
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.22);
  } catch (error) {
    // The display also flashes, so the timer still signals completion without audio.
  }
}
document.querySelectorAll(".timer-preset").forEach((button) => {
  button.addEventListener("click", () => {
    stopTimer();
    timerPreset = Number(button.dataset.seconds);
    timerRemaining = timerPreset;
    timerDisplay.classList.remove("is-done");
    timerStatus.textContent = "Ready when you are.";
    document.querySelectorAll(".timer-preset").forEach((item) => item.classList.toggle("is-selected", item === button));
    paintTimer();
  });
});
timerStart.addEventListener("click", () => {
  if (timerInterval) {
    stopTimer();
    timerStatus.textContent = "Paused. Take your time.";
    return;
  }
  if (timerRemaining <= 0) {
    timerRemaining = timerPreset;
    paintTimer();
  }
  timerDisplay.classList.remove("is-done");
  timerStart.textContent = "Pause";
  timerStatus.textContent = "Rest timer running.";
  timerInterval = window.setInterval(() => {
    timerRemaining -= 1;
    paintTimer();
    if (timerRemaining <= 0) {
      stopTimer();
      timerRemaining = 0;
      paintTimer();
      timerStatus.textContent = "Rest complete. Back to it.";
      timerDisplay.classList.add("is-done");
      beepWhenDone();
    }
  }, 1000);
});
timerReset.addEventListener("click", () => {
  stopTimer();
  timerRemaining = timerPreset;
  timerDisplay.classList.remove("is-done");
  timerStatus.textContent = "Timer reset.";
  paintTimer();
});

// Exercise guide data: ten approachable movements in each of six groups.
const exerciseNames = {
  Chest: ["Barbell Bench Press", "Dumbbell Bench Press", "Incline Dumbbell Press", "Push-up", "Machine Chest Press", "Dumbbell Fly", "Cable Fly", "Decline Push-up", "Close-grip Push-up", "Incline Push-up"],
  Back: ["Lat Pulldown", "Assisted Pull-up", "Seated Cable Row", "One-arm Dumbbell Row", "Chest-supported Row", "Barbell Row", "Straight-arm Pulldown", "Back Extension", "Inverted Row", "Dumbbell Pullover"],
  Legs: ["Bodyweight Squat", "Goblet Squat", "Barbell Back Squat", "Leg Press", "Romanian Deadlift", "Dumbbell Lunge", "Step-up", "Leg Curl", "Leg Extension", "Standing Calf Raise"],
  Shoulders: ["Dumbbell Shoulder Press", "Barbell Overhead Press", "Dumbbell Lateral Raise", "Front Raise", "Rear Delt Fly", "Face Pull", "Arnold Press", "Machine Shoulder Press", "Cable Lateral Raise", "Scaption Raise"],
  Arms: ["Dumbbell Biceps Curl", "Hammer Curl", "Cable Biceps Curl", "Preacher Curl", "Triceps Pushdown", "Overhead Triceps Extension", "Dumbbell Kickback", "Close-grip Bench Press", "Reverse Curl", "Wrist Curl"],
  Core: ["Front Plank", "Dead Bug", "Bird Dog", "Crunch", "Reverse Crunch", "Knee Raise", "Pallof Press", "Side Plank", "Bicycle Crunch", "Heel Tap"]
};
const groupDetails = {
  Chest: { muscles: "Pectorals, with the triceps and front shoulders assisting.", cues: ["Set your feet firmly and keep your ribs controlled.", "Move with a steady tempo and keep wrists stacked.", "Stop at a comfortable range, then press smoothly."], mistakes: ["Bouncing or rushing the lowering phase.", "Letting wrists fold far backward."], prescription: "3 sets × 8–12 reps" },
  Back: { muscles: "Lats and upper back, with the biceps helping the pull.", cues: ["Start tall with a braced trunk.", "Pull elbows toward your sides without jerking.", "Return slowly until you feel a comfortable stretch."], mistakes: ["Swinging the torso to move the load.", "Shrugging shoulders toward the ears."], prescription: "3 sets × 8–12 reps" },
  Legs: { muscles: "Quadriceps and glutes, with hamstrings supporting the movement.", cues: ["Brace your middle and keep your whole foot grounded.", "Let knees track in line with your toes.", "Use a controlled depth that feels stable."], mistakes: ["Rushing through a shallow, uncontrolled rep.", "Letting knees collapse inward."], prescription: "3 sets × 8–10 reps" },
  Shoulders: { muscles: "Deltoids, with upper back and triceps assisting.", cues: ["Stand or sit tall with a gently braced core.", "Move smoothly without shrugging.", "Use a range that stays comfortable for your shoulders."], mistakes: ["Leaning back to force extra range.", "Swinging the weights for momentum."], prescription: "3 sets × 8–12 reps" },
  Arms: { muscles: "The biceps or triceps depending on the movement, with forearms assisting.", cues: ["Keep your upper arm steady where practical.", "Use a comfortable grip and smooth tempo.", "Lower under control instead of letting the weight drop."], mistakes: ["Rocking the body to create momentum.", "Using a load that makes the range uncomfortable."], prescription: "2–3 sets × 10–12 reps" },
  Core: { muscles: "Abdominals and deeper trunk muscles, with the hips assisting as needed.", cues: ["Breathe steadily and gently brace your middle.", "Keep your lower back and pelvis controlled.", "Move slowly enough to stay balanced."], mistakes: ["Holding your breath through every rep.", "Letting the lower back arch or twist."], prescription: "2–3 sets × 8–12 reps" }
};
const exercises = Object.entries(exerciseNames).flatMap(([group, names]) => names.map((name, index) => ({ name, group, index })));
const exerciseGrid = document.querySelector("#exercise-grid");
const exerciseSearch = document.querySelector("#exercise-search");
const guideEmpty = document.querySelector("#guide-empty");
const resultCount = document.querySelector("#exercise-result-count");
const dialog = document.querySelector("#exercise-dialog");
const dialogContent = document.querySelector("#dialog-content");
let activeFilter = "All";

function renderExerciseGuide() {
  const query = exerciseSearch.value.trim().toLowerCase();
  const shown = exercises.filter((exercise) => (activeFilter === "All" || exercise.group === activeFilter) && exercise.name.toLowerCase().includes(query));
  exerciseGrid.replaceChildren();
  shown.forEach((exercise) => {
    const card = document.createElement("button");
    card.className = "guide-card";
    card.type = "button";
    const name = document.createElement("span");
    name.className = "guide-card-name";
    name.textContent = exercise.name;
    const group = document.createElement("span");
    group.className = "guide-card-group";
    group.textContent = exercise.group;
    card.append(name, group);
    card.addEventListener("click", () => openExercise(exercise));
    exerciseGrid.append(card);
  });
  resultCount.textContent = `${shown.length} exercises`;
  guideEmpty.hidden = shown.length !== 0;
}
function openExercise(exercise) {
  const detail = groupDetails[exercise.group];
  const makeList = (items, ordered = false) => {
    const list = document.createElement(ordered ? "ol" : "ul");
    items.forEach((item) => {
      const li = document.createElement("li");
      li.textContent = item;
      list.append(li);
    });
    return list;
  };
  dialogContent.replaceChildren();
  const heading = document.createElement("div");
  heading.className = "dialog-title-row";
  const eyebrow = document.createElement("p");
  eyebrow.className = "eyebrow";
  eyebrow.textContent = `${exercise.group.toUpperCase()} MOVEMENT`;
  const title = document.createElement("h2");
  title.id = "detail-title";
  title.textContent = exercise.name;
  heading.append(eyebrow, title);

  const stage = document.createElement("div");
  stage.className = "muscle-badge-panel";
  stage.setAttribute("aria-label", `${exercise.group} muscle group`);
  const groupSymbols = { Chest: "◉", Back: "↕", Legs: "⌁", Shoulders: "△", Arms: "↗", Core: "◎" };
  const badge = document.createElement("span");
  badge.className = "muscle-detail-badge";
  const symbol = document.createElement("span");
  symbol.className = "muscle-detail-symbol";
  symbol.setAttribute("aria-hidden", "true");
  symbol.textContent = groupSymbols[exercise.group];
  const groupName = document.createElement("span");
  groupName.textContent = exercise.group;
  badge.append(symbol, groupName);
  stage.append(badge);

  const columns = document.createElement("div");
  columns.className = "detail-columns";
  const makeBlock = (label, content) => {
    const block = document.createElement("section");
    block.className = "detail-block";
    const h3 = document.createElement("h3");
    h3.textContent = label;
    block.append(h3, content);
    return block;
  };
  const muscleText = document.createElement("p");
  muscleText.textContent = detail.muscles;
  columns.append(makeBlock("Primary muscles", muscleText), makeBlock("Form cues", makeList(detail.cues, true)), makeBlock("Avoid these", makeList(detail.mistakes)));
  const prescription = document.createElement("p");
  prescription.className = "beginner-prescription";
  prescription.textContent = `Beginner starting point: ${detail.prescription}. Choose a load you can control.`;
  const logButton = document.createElement("button");
  logButton.className = "button button-primary dialog-log-button";
  logButton.type = "button";
  logButton.textContent = "Log this exercise →";
  logButton.addEventListener("click", () => {
    dialog.close();
    nameInput.value = exercise.name;
    showPage("log");
    nameInput.focus();
  });
  dialogContent.append(heading, stage, columns, prescription, logButton);
  dialog.showModal();
}
exerciseSearch.addEventListener("input", renderExerciseGuide);
document.querySelectorAll(".filter-chip").forEach((chip) => chip.addEventListener("click", () => {
  activeFilter = chip.dataset.filter;
  document.querySelectorAll(".filter-chip").forEach((item) => item.classList.toggle("is-selected", item === chip));
  renderExerciseGuide();
}));
document.querySelector(".dialog-close").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});

paintTimer();
renderExerciseGuide();

// Rotate original workout reminders every five minutes; the arrow advances on demand.
const quotes = [
  "Strength grows every time you choose to begin.",
  "Show up for the version of you you're building.",
  "One focused set can change the whole session.",
  "Progress is earned one honest rep at a time.",
  "Your pace is allowed to be your own.",
  "Discipline is a promise you keep to yourself.",
  "Start where you are. Build from there.",
  "Effort today becomes confidence tomorrow.",
  "You get stronger by returning to the work.",
  "Small wins are still wins. Stack them up.",
  "Breathe, brace, and believe in the next rep.",
  "Consistency makes ordinary days powerful.",
  "Your only competition is who you were yesterday.",
  "Make room for progress, not perfection.",
  "Strong habits build strong bodies.",
  "Every session is a vote for your future self.",
  "Keep going. The work is working.",
  "A little stronger is still stronger.",
  "Focus on the rep in front of you.",
  "The best time to build momentum is now.",
  "Trust the practice. Respect the process.",
  "You don't need a perfect day to make progress."
];
const quoteText = document.querySelector("#quote-text");
let quoteIndex = Math.floor(Math.random() * quotes.length);
function showNextQuote() {
  quoteIndex = (quoteIndex + 1) % quotes.length;
  quoteText.classList.add("quote-changing");
  window.setTimeout(() => {
    quoteText.textContent = quotes[quoteIndex];
    quoteText.classList.remove("quote-changing");
  }, 130);
}
quoteText.textContent = quotes[quoteIndex];
document.querySelector("#quote-next").addEventListener("click", showNextQuote);
window.setInterval(showNextQuote, 5 * 60 * 1000);

renderWorkout();
