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
const pageStage = document.querySelector("#page-stage");
let activePageName = navTabs.find((tab) => tab.classList.contains("is-active"))?.dataset.page || "home";
let transitionIncomingPage = null;
let pageTransitionTimer = null;
let isPageTransitioning = false;
let pageSwipeStart = null;

function updateNavSelection(pageName) {
  navTabs.forEach((tab) => {
    const isCurrent = tab.dataset.page === pageName;
    tab.classList.toggle("is-active", isCurrent);
    if (isCurrent) tab.setAttribute("aria-current", "page");
    else tab.removeAttribute("aria-current");
  });
  const index = navTabs.findIndex((tab) => tab.dataset.page === pageName);
  document.querySelector(".main-nav").style.setProperty("--tab-index", String(Math.max(index, 0)));
}

function finishPageTransition() {
  if (!isPageTransitioning) return;
  window.clearTimeout(pageTransitionTimer);
  isPageTransitioning = false;
  transitionIncomingPage = null;
  pageStage.classList.remove("is-transitioning");
  pageStage.classList.add("has-switched");
  pageStage.style.removeProperty("height");
  pages.forEach((page) => {
    const isCurrent = page.id === `page-${activePageName}`;
    page.hidden = !isCurrent;
    page.classList.toggle("active", isCurrent);
    page.classList.remove("cube-out-left", "cube-out-right", "cube-in-left", "cube-in-right");
  });
}

function showPage(pageName) {
  const targetIndex = navTabs.findIndex((tab) => tab.dataset.page === pageName);
  if (targetIndex < 0) return;
  pageStage.classList.remove("edge-bounce-left", "edge-bounce-right");
  if (isPageTransitioning) finishPageTransition();

  const currentIndex = navTabs.findIndex((tab) => tab.dataset.page === activePageName);
  if (currentIndex === targetIndex) {
    updateNavSelection(pageName);
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }

  const outgoing = pages.find((page) => page.id === `page-${activePageName}`);
  const incoming = pages.find((page) => page.id === `page-${pageName}`);
  if (!outgoing || !incoming) return;

  const direction = targetIndex > currentIndex ? "left" : "right";
  incoming.hidden = false;
  pageStage.style.height = `${Math.max(outgoing.getBoundingClientRect().height, incoming.scrollHeight)}px`;
  pageStage.classList.add("is-transitioning");
  outgoing.classList.remove("active");
  incoming.classList.add("active");
  outgoing.classList.add(`cube-out-${direction}`);
  incoming.classList.add(`cube-in-${direction}`);
  activePageName = pageName;
  transitionIncomingPage = incoming;
  isPageTransitioning = true;
  updateNavSelection(pageName);
  window.scrollTo({ top: 0, behavior: "smooth" });

  window.clearTimeout(pageTransitionTimer);
  pageTransitionTimer = window.setTimeout(finishPageTransition, 560);
}

function isPageSwipeBlocked(target) {
  if (!(target instanceof Element)) return true;
  if (target.closest("button, input, textarea, select, label, a, [contenteditable='true'], .muscle-filters, .chip-list, .timer-presets, .quick-picks, .main-nav, .exercise-dialog, .gif-lightbox")) return true;

  let element = target;
  while (element && element !== pageStage) {
    const style = window.getComputedStyle(element);
    const scrollableX = ["auto", "scroll", "overlay"].includes(style.overflowX);
    if (scrollableX && element.scrollWidth > element.clientWidth + 2) return true;
    element = element.parentElement;
  }
  return false;
}

function bounceAtPageEdge(direction) {
  pageStage.classList.remove("edge-bounce-left", "edge-bounce-right");
  void pageStage.offsetWidth;
  pageStage.classList.add(`edge-bounce-${direction}`);
}

pageStage.addEventListener("animationend", (event) => {
  if (event.target === transitionIncomingPage) finishPageTransition();
  if (event.target === pageStage) pageStage.classList.remove("edge-bounce-left", "edge-bounce-right");
});
pageStage.addEventListener("pointerdown", (event) => {
  if (isPageTransitioning || dialog.open || gifLightbox.open) return;
  if (!event.isPrimary || (event.pointerType === "mouse" && event.button !== 0)) return;
  if (isPageSwipeBlocked(event.target)) return;
  pageSwipeStart = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, time: performance.now() };
});
pageStage.addEventListener("pointerup", (event) => {
  const start = pageSwipeStart;
  pageSwipeStart = null;
  if (!start || start.pointerId !== event.pointerId || isPageTransitioning) return;
  const deltaX = event.clientX - start.x;
  const deltaY = event.clientY - start.y;
  const elapsed = Math.max(performance.now() - start.time, 1);
  const speedX = Math.abs(deltaX) / elapsed;
  if (Math.abs(deltaX) < 68 || Math.abs(deltaX) < Math.abs(deltaY) * 1.35) return;
  if (Math.abs(deltaX) < 105 && speedX < 0.48) return;

  const currentIndex = navTabs.findIndex((tab) => tab.dataset.page === activePageName);
  const direction = deltaX < 0 ? 1 : -1;
  const nextIndex = currentIndex + direction;
  if (nextIndex < 0 || nextIndex >= navTabs.length) {
    bounceAtPageEdge(direction > 0 ? "left" : "right");
    return;
  }
  showPage(navTabs[nextIndex].dataset.page);
});
pageStage.addEventListener("pointercancel", () => {
  pageSwipeStart = null;
});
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
  Core: ["Front Plank", "Dead Bug", "Crunch", "Reverse Crunch", "Knee Raise", "Pallof Press", "Side Plank", "Bicycle Crunch", "Heel Tap"]
};
const groupDetails = {
  Chest: { muscles: "Pectorals, with the triceps and front shoulders assisting.", cues: ["Set your feet firmly and keep your ribs controlled.", "Move with a steady tempo and keep wrists stacked.", "Stop at a comfortable range, then press smoothly."], mistakes: ["Bouncing or rushing the lowering phase.", "Letting wrists fold far backward."], prescription: "3 sets × 8–12 reps" },
  Back: { muscles: "Lats and upper back, with the biceps helping the pull.", cues: ["Start tall with a braced trunk.", "Pull elbows toward your sides without jerking.", "Return slowly until you feel a comfortable stretch."], mistakes: ["Swinging the torso to move the load.", "Shrugging shoulders toward the ears."], prescription: "3 sets × 8–12 reps" },
  Legs: { muscles: "Quadriceps and glutes, with hamstrings supporting the movement.", cues: ["Brace your middle and keep your whole foot grounded.", "Let knees track in line with your toes.", "Use a controlled depth that feels stable."], mistakes: ["Rushing through a shallow, uncontrolled rep.", "Letting knees collapse inward."], prescription: "3 sets × 8–10 reps" },
  Shoulders: { muscles: "Deltoids, with upper back and triceps assisting.", cues: ["Stand or sit tall with a gently braced core.", "Move smoothly without shrugging.", "Use a range that stays comfortable for your shoulders."], mistakes: ["Leaning back to force extra range.", "Swinging the weights for momentum."], prescription: "3 sets × 8–12 reps" },
  Arms: { muscles: "The biceps or triceps depending on the movement, with forearms assisting.", cues: ["Keep your upper arm steady where practical.", "Use a comfortable grip and smooth tempo.", "Lower under control instead of letting the weight drop."], mistakes: ["Rocking the body to create momentum.", "Using a load that makes the range uncomfortable."], prescription: "2–3 sets × 10–12 reps" },
  Core: { muscles: "Abdominals and deeper trunk muscles, with the hips assisting as needed.", cues: ["Breathe steadily and gently brace your middle.", "Keep your lower back and pelvis controlled.", "Move slowly enough to stay balanced."], mistakes: ["Holding your breath through every rep.", "Letting the lower back arch or twist."], prescription: "2–3 sets × 8–12 reps" }
};
// IDs checked against ExerciseDB V1 catalog records; replacement GIFs were also
// checked against detail metadata and media.
const exerciseIds = {
  "Barbell Bench Press": "EIeI8Vf",
  "Dumbbell Bench Press": "SpYC0Kp",
  "Incline Dumbbell Press": "PG1kcIb",
  "Push-up": "I4hDWkc",
  "Machine Chest Press": "DOoWcnA",
  "Dumbbell Fly": "yz9nUhF",
  "Cable Fly": "lJJ7Yq8",
  "Decline Push-up": "i5cEhka",
  "Close-grip Push-up": "x6KpKpq",
  "Incline Push-up": "B1EVP9F",
  "Lat Pulldown": "7F1DVzn",
  "Assisted Pull-up": "kiJ4Z2K",
  "Seated Cable Row": "fUBheHs",
  "One-arm Dumbbell Row": "C0MA9bC",
  "Chest-supported Row": "BgljGjd",
  "Barbell Row": "eZyBC3j",
  "Straight-arm Pulldown": "x69MAlq",
  "Back Extension": "rUXfn3R",
  "Inverted Row": "bZGHsAZ",
  "Dumbbell Pullover": "9XjtHvS",
  "Bodyweight Squat": "LIlE5Tn",
  "Goblet Squat": "yn8yg1r",
  "Barbell Back Squat": "qXTaZnJ",
  "Leg Press": "10Z2DXU",
  "Romanian Deadlift": "wQ2c4XD",
  "Dumbbell Lunge": "RRWFUcw",
  "Step-up": "aXtJhlg",
  "Leg Curl": "Zg3XY7P",
  "Leg Extension": "my33uHU",
  "Standing Calf Raise": "bJYHBIN",
  "Dumbbell Shoulder Press": "q7qkONO",
  "Barbell Overhead Press": "kTbSH9h",
  "Dumbbell Lateral Raise": "DsgkuIt",
  "Front Raise": "3eGE2JC",
  "Rear Delt Fly": "v1qBec9",
  "Face Pull": "wqNPGCg",
  "Machine Shoulder Press": "67n3r98",
  "Arnold Press": "Xy4jlWA",
  "Cable Lateral Raise": "goJ6ezq",
  "Scaption Raise": "DsgkuIt",
  "Dumbbell Biceps Curl": "NbVPDMW",
  "Hammer Curl": "2NpxjC1",
  "Cable Biceps Curl": "G08RZcQ",
  "Preacher Curl": "jivWf8n",
  "Triceps Pushdown": "gAwDzB3",
  "Overhead Triceps Extension": "dZl9Q27",
  "Dumbbell Kickback": "W6PxUkg",
  "Close-grip Bench Press": "J6Dx1Mu",
  "Reverse Curl": "xNrS20v",
  "Wrist Curl": "82LxxkW",
  "Front Plank": "VBAWRPG",
  "Dead Bug": "iny3m5y",
  "Crunch": "BMMolZ3",
  "Reverse Crunch": "nCU1Ekp",
  "Knee Raise": "03lzqwk",
  "Pallof Press": "9pa4H5m",
  "Side Plank": "5VXmnV5",
  "Bicycle Crunch": "1ZFqTDN",
  "Heel Tap": "qaZVsGk"
};
const exercises = Object.entries(exerciseNames).flatMap(([group, names]) => names.map((name, index) => ({ name, group, index, exerciseId: exerciseIds[name] || null })));
const exerciseGrid = document.querySelector("#exercise-grid");
const exerciseSearch = document.querySelector("#exercise-search");
const guideEmpty = document.querySelector("#guide-empty");
const resultCount = document.querySelector("#exercise-result-count");
const dialog = document.querySelector("#exercise-dialog");
const dialogContent = document.querySelector("#dialog-content");
const gifLightbox = document.querySelector("#gif-lightbox");
const gifLightboxImage = document.querySelector("#gif-lightbox-image");
let activeFilter = "All";
let visibleExercises = [];
let currentExerciseIndex = -1;
let activeOriginCard = null;
let pendingDialogCloseAction = null;
let dialogCloseFallback = null;
let suppressGifTapUntil = 0;
const EXERCISEDB_API = "https://oss.exercisedb.dev/api/v1";
// Keep resolved IDs for this page session. Media itself is fetched fresh on every open.
const exerciseIdCache = new Map();

function renderExerciseGuide() {
  const query = exerciseSearch.value.trim().toLowerCase();
  const shown = exercises.filter((exercise) => (activeFilter === "All" || exercise.group === activeFilter) && exercise.name.toLowerCase().includes(query));
  visibleExercises = shown;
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
    card.addEventListener("click", () => openExercise(exercise, card));
    exerciseGrid.append(card);
  });
  resultCount.textContent = `${shown.length} exercises`;
  guideEmpty.hidden = shown.length !== 0;
}
function openExercise(exercise, originCard) {
  currentExerciseIndex = visibleExercises.indexOf(exercise);
  if (currentExerciseIndex < 0) currentExerciseIndex = 0;
  activeOriginCard = originCard || exerciseGrid.children[currentExerciseIndex] || null;
  renderExerciseContent(exercise);
  dialog.showModal();
  setDialogOrigin(activeOriginCard);
  dialog.classList.add("is-opening");
}

function renderExerciseContent(exercise, slideDirection = 0) {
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
  if (slideDirection === 0) dialogContent.classList.remove("is-switching");
  dialogContent.replaceChildren();
  const handle = document.createElement("div");
  handle.className = "dialog-handle";
  handle.setAttribute("aria-hidden", "true");
  const handleBar = document.createElement("span");
  handle.append(handleBar);

  const heading = document.createElement("div");
  heading.className = "dialog-title-row";
  const title = document.createElement("h2");
  title.id = "detail-title";
  title.textContent = exercise.name;
  const detailNavigation = document.createElement("div");
  detailNavigation.className = "detail-navigation";
  detailNavigation.setAttribute("role", "group");
  detailNavigation.setAttribute("aria-label", "Browse exercises");
  const previousButton = document.createElement("button");
  previousButton.className = "detail-nav-button";
  previousButton.type = "button";
  previousButton.setAttribute("aria-label", "Previous exercise");
  previousButton.textContent = "←";
  previousButton.disabled = visibleExercises.length < 2;
  previousButton.addEventListener("click", () => navigateExercise(-1));
  const nextButton = document.createElement("button");
  nextButton.className = "detail-nav-button";
  nextButton.type = "button";
  nextButton.setAttribute("aria-label", "Next exercise");
  nextButton.textContent = "→";
  nextButton.disabled = visibleExercises.length < 2;
  nextButton.addEventListener("click", () => navigateExercise(1));
  detailNavigation.append(previousButton, nextButton);
  heading.append(title, detailNavigation);
  enableSheetDrag(handle, heading);

  const stage = document.createElement("div");
  stage.className = "exercise-media-card is-loading";
  stage.setAttribute("aria-label", `${exercise.name} demonstration`);
  showMuscleFallback(stage, exercise.group, "Loading exercise animation…");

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
  const targets = document.createElement("section");
  targets.className = "detail-target";
  const groupBadge = document.createElement("span");
  groupBadge.className = "muscle-group-pill";
  groupBadge.textContent = exercise.group;
  const targetsCopy = document.createElement("div");
  const targetsLabel = document.createElement("h3");
  targetsLabel.textContent = "Muscles worked";
  targetsCopy.append(targetsLabel, muscleText);
  targets.append(groupBadge, targetsCopy);
  const cues = makeBlock("Form cues", makeList(detail.cues, true));
  const mistakes = makeBlock("Common mistakes", makeList(detail.mistakes));
  const prescription = document.createElement("p");
  prescription.className = "beginner-prescription";
  prescription.textContent = `Beginner sets × reps: ${detail.prescription}. Choose a load you can control.`;
  const logButton = document.createElement("button");
  logButton.className = "button button-primary dialog-log-button";
  logButton.type = "button";
  logButton.textContent = "Log this exercise →";
  logButton.addEventListener("click", () => {
    requestDialogClose(() => {
      nameInput.value = exercise.name;
      showPage("log");
      nameInput.focus();
    });
  });
  dialogContent.append(handle, heading, stage, targets, cues, mistakes, prescription, logButton);
  loadExerciseMedia(exercise, stage);

  if (slideDirection !== 0) {
    dialogContent.classList.remove("is-switching");
    dialogContent.style.setProperty("--exercise-slide-start", slideDirection > 0 ? "22px" : "-22px");
    dialogContent.style.setProperty("--exercise-slide-overshoot", slideDirection > 0 ? "-3px" : "3px");
    void dialogContent.offsetWidth;
    dialogContent.classList.add("is-switching");
  }
}

function navigateExercise(direction) {
  if (!dialog.open || visibleExercises.length < 2) return;
  currentExerciseIndex = (currentExerciseIndex + direction + visibleExercises.length) % visibleExercises.length;
  renderExerciseContent(visibleExercises[currentExerciseIndex], direction);
  dialog.scrollTop = 0;
}

function setDialogOrigin(card) {
  if (!card || !dialog.open) return;
  const cardRect = card.getBoundingClientRect();
  const dialogRect = dialog.getBoundingClientRect();
  const dragOffset = Number.parseFloat(dialog.style.getPropertyValue("--detail-drag-offset")) || 0;
  const x = cardRect.left + cardRect.width / 2 - dialogRect.left;
  const y = cardRect.top + cardRect.height / 2 - (dialogRect.top - dragOffset);
  dialog.style.transformOrigin = `${x}px ${y}px`;
}

function requestDialogClose(afterClose = null) {
  if (!dialog.open || dialog.classList.contains("is-closing")) return;
  pendingDialogCloseAction = afterClose;
  setDialogOrigin(activeOriginCard);
  const dragOffset = Number.parseFloat(dialog.style.getPropertyValue("--detail-drag-offset")) || 0;
  dialog.style.setProperty("--close-start-y", `${dragOffset}px`);
  dialog.style.removeProperty("transform");
  dialog.classList.remove("is-opening", "is-dragging", "is-settling");
  dialog.classList.add("is-closing");
  window.clearTimeout(dialogCloseFallback);
  dialogCloseFallback = window.setTimeout(() => {
    if (dialog.open && dialog.classList.contains("is-closing")) dialog.close();
  }, 420);
}

// The handle and title area follow the pointer until the rubber-band range.
function enableSheetDrag(...surfaces) {
  let pointerId = null;
  let activeSurface = null;
  let startY = 0;
  let lastY = 0;
  let lastTime = 0;
  let velocityY = 0;
  let dragDistance = 0;

  const settleSheet = () => {
    dialog.classList.remove("is-dragging");
    dialog.classList.add("is-settling");
    dialog.style.setProperty("--detail-drag-offset", "0px");
    dialog.style.transform = "translateY(0)";
    window.setTimeout(() => {
      dialog.classList.remove("is-settling");
      dialog.style.removeProperty("transform");
      dialog.style.removeProperty("--detail-drag-offset");
    }, 380);
  };

  surfaces.forEach((surface) => {
    surface.addEventListener("pointerdown", (event) => {
      if (!event.isPrimary || (event.pointerType === "mouse" && event.button !== 0)) return;
      if (event.target.closest("button")) return;
      pointerId = event.pointerId;
      activeSurface = surface;
      startY = event.clientY;
      lastY = event.clientY;
      lastTime = performance.now();
      velocityY = 0;
      dragDistance = 0;
      dialog.classList.remove("is-opening", "is-settling");
      dialog.classList.add("is-dragging");
      activeSurface.setPointerCapture(pointerId);
    });

    surface.addEventListener("pointermove", (event) => {
      if (event.pointerId !== pointerId) return;
      const now = performance.now();
      const deltaTime = Math.max(now - lastTime, 1);
      velocityY = (event.clientY - lastY) / deltaTime;
      lastY = event.clientY;
      lastTime = now;
      dragDistance = Math.max(0, event.clientY - startY);
      const resisted = dragDistance <= 180 ? dragDistance : 180 + (dragDistance - 180) * 0.18;
      dialog.style.setProperty("--detail-drag-offset", `${resisted}px`);
      dialog.style.transform = `translateY(${resisted}px)`;
    });

    surface.addEventListener("pointerup", (event) => {
      if (event.pointerId !== pointerId) return;
      const shouldClose = dragDistance > 120 || (dragDistance > 48 && velocityY > 0.75);
      pointerId = null;
      activeSurface = null;
      if (shouldClose) {
        requestDialogClose();
        return;
      }
      settleSheet();
    });
    surface.addEventListener("pointercancel", (event) => {
      if (event.pointerId !== pointerId) return;
      pointerId = null;
      activeSurface = null;
      settleSheet();
    });
  });
}

function showMuscleFallback(stage, group, message) {
  const groupSymbols = { Chest: "◉", Back: "↕", Legs: "⌁", Shoulders: "△", Arms: "↗", Core: "◎" };
  stage.replaceChildren();
  stage.classList.remove("is-loading");
  const badge = document.createElement("span");
  badge.className = "muscle-detail-badge";
  const symbol = document.createElement("span");
  symbol.className = "muscle-detail-symbol";
  symbol.setAttribute("aria-hidden", "true");
  symbol.textContent = groupSymbols[group];
  const label = document.createElement("span");
  label.textContent = group;
  const status = document.createElement("span");
  status.className = "media-status";
  status.textContent = message;
  badge.append(symbol, label, status);
  stage.append(badge);
}

function getExerciseData(exercise) {
  const nameKey = exercise.name.toLowerCase();
  const knownId = exercise.exerciseId || exerciseIdCache.get(nameKey);

  // Known exercises get one fresh detail request on each open so rotating URLs update.
  if (knownId) {
    exercise.exerciseId = knownId;
    return fetchExerciseById(knownId);
  }

  // Unknown IDs get one on-demand exact-name search; do not show a different movement.
  return searchExactExercise(exercise, nameKey);
}

async function fetchExerciseById(exerciseId) {
  const response = await fetch(`${EXERCISEDB_API}/exercises/${encodeURIComponent(exerciseId)}`);
  if (!response.ok) throw new Error(`ExerciseDB returned ${response.status}`);
  const payload = await response.json();
  if (!payload.success || !payload.data?.gifUrl) throw new Error("No exercise animation was returned");
  return payload.data;
}

async function searchExactExercise(exercise, nameKey) {
  const searchUrl = `${EXERCISEDB_API}/exercises/search?search=${encodeURIComponent(exercise.name)}`;
  const response = await fetch(searchUrl);
  if (!response.ok) throw new Error(`ExerciseDB returned ${response.status}`);
  const payload = await response.json();
  const results = Array.isArray(payload.data) ? payload.data : [];
  const normalize = (text) => text.toLowerCase().replace(/[^a-z0-9]/g, "");
  const exact = results.find((item) => normalize(item.name) === normalize(exercise.name));
  if (!exact?.exerciseId || !exact.gifUrl) throw new Error("No exact exercise match was found");

  // The search response already includes fresh media. Save only its stable ID for next time.
  exercise.exerciseId = exact.exerciseId;
  exerciseIdCache.set(nameKey, exact.exerciseId);
  return exact;
}

async function loadExerciseMedia(exercise, stage) {
  try {
    const data = await getExerciseData(exercise);
    if (!dialog.open || !stage.isConnected) return;
    const image = document.createElement("img");
    image.className = "exercise-gif";
    image.alt = `${data.name || exercise.name} exercise demonstration`;
    image.addEventListener("error", () => showMuscleFallback(stage, exercise.group, "Animation unavailable right now."), { once: true });
    const zoomButton = document.createElement("button");
    zoomButton.className = "gif-zoom-trigger";
    zoomButton.type = "button";
    zoomButton.setAttribute("aria-label", `View ${exercise.name} animation full screen`);
    zoomButton.append(image);
    zoomButton.addEventListener("click", (event) => {
      if (performance.now() < suppressGifTapUntil) {
        event.preventDefault();
        return;
      }
      openGifLightbox(data, exercise);
    });
    stage.replaceChildren(zoomButton);
    stage.classList.remove("is-loading");
    image.src = data.gifUrl;
  } catch (error) {
    if (dialog.open && stage.isConnected) showMuscleFallback(stage, exercise.group, "Animation unavailable right now.");
  }
}

function openGifLightbox(data, exercise) {
  gifLightboxImage.src = data.gifUrl;
  gifLightboxImage.alt = `${data.name || exercise.name} exercise demonstration enlarged`;
  gifLightbox.showModal();
}

exerciseSearch.addEventListener("input", renderExerciseGuide);
document.querySelectorAll(".filter-chip").forEach((chip) => chip.addEventListener("click", () => {
  activeFilter = chip.dataset.filter;
  document.querySelectorAll(".filter-chip").forEach((item) => item.classList.toggle("is-selected", item === chip));
  renderExerciseGuide();
}));
document.querySelector(".dialog-close").addEventListener("click", () => requestDialogClose());
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) requestDialogClose();
});
dialog.addEventListener("cancel", (event) => {
  event.preventDefault();
  requestDialogClose();
});
dialog.addEventListener("animationend", (event) => {
  if (event.target !== dialog) return;
  if (event.animationName === "detail-origin-pop") dialog.classList.remove("is-opening");
  if (event.animationName === "detail-origin-close" && dialog.open) dialog.close();
});
dialog.addEventListener("close", () => {
  window.clearTimeout(dialogCloseFallback);
  dialog.classList.remove("is-opening", "is-closing", "is-dragging", "is-settling");
  dialog.style.removeProperty("transform");
  dialog.style.removeProperty("transform-origin");
  dialog.style.removeProperty("--detail-drag-offset");
  dialog.style.removeProperty("--close-start-y");
  dialogContent.classList.remove("is-switching");
  const afterClose = pendingDialogCloseAction;
  pendingDialogCloseAction = null;
  if (afterClose) afterClose();
});
dialogContent.addEventListener("pointerdown", (event) => {
  if (!event.isPrimary || (event.pointerType === "mouse" && event.button !== 0)) return;
  const control = event.target.closest("button, a, input, textarea, select");
  if (control && !control.classList.contains("gif-zoom-trigger")) return;
  dialogContent.swipeStart = { x: event.clientX, y: event.clientY, time: performance.now(), target: event.target };
});
dialogContent.addEventListener("pointerup", (event) => {
  const start = dialogContent.swipeStart;
  dialogContent.swipeStart = null;
  if (!start) return;
  const deltaX = event.clientX - start.x;
  const deltaY = event.clientY - start.y;
  const elapsed = Math.max(performance.now() - start.time, 1);
  const speedX = deltaX / elapsed;
  if (Math.abs(deltaX) < 58 || Math.abs(deltaX) < Math.abs(deltaY) * 1.25) return;
  if (Math.abs(deltaX) < 105 && Math.abs(speedX) < 0.48) return;
  if (start.target.closest(".gif-zoom-trigger")) suppressGifTapUntil = performance.now() + 500;
  navigateExercise(deltaX < 0 ? 1 : -1);
});
dialogContent.addEventListener("pointercancel", () => {
  dialogContent.swipeStart = null;
});
dialogContent.addEventListener("animationend", (event) => {
  if (event.target !== dialogContent || event.animationName !== "detail-exercise-snap") return;
  dialogContent.classList.remove("is-switching");
  dialogContent.style.removeProperty("--exercise-slide-start");
  dialogContent.style.removeProperty("--exercise-slide-overshoot");
});
document.querySelector("#gif-lightbox-close").addEventListener("click", () => gifLightbox.close());
gifLightbox.addEventListener("click", (event) => {
  if (event.target === gifLightbox) gifLightbox.close();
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
