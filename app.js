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

renderWorkout();
