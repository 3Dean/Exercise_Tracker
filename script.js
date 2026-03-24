const STORAGE_KEY = "workoutTrackerEntries";

const form = document.getElementById("entryForm");
const entriesList = document.getElementById("entriesList");
const emptyState = document.getElementById("emptyState");
const totalWorkoutsEl = document.getElementById("totalWorkouts");
const currentStreakEl = document.getElementById("currentStreak");
const latestWaistEl = document.getElementById("latestWaist");

let entries = loadEntries();

form.date.value = new Date().toISOString().split("T")[0];
render();

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const formData = new FormData(form);
  const entry = {
    id: crypto.randomUUID(),
    date: formData.get("date"),
    dayType: formData.get("dayType").trim(),
    pushups: toNumber(formData.get("pushups")),
    trianglePushups: toNumber(formData.get("trianglePushups")),
    rows: toNumber(formData.get("rows")),
    squats: toNumber(formData.get("squats")),
    core: toNumber(formData.get("core")),
    plank: toNumber(formData.get("plank")),
    energy: formData.get("energy").trim(),
    waist: formData.get("waist").trim(),
    notes: formData.get("notes").trim()
  };

  entries.unshift(entry);
  saveEntries();
  form.reset();
  form.date.value = new Date().toISOString().split("T")[0];
  render();
});

entriesList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-delete-id]");

  if (!button) {
    return;
  }

  const entryId = button.dataset.deleteId;
  entries = entries.filter((entry) => entry.id !== entryId);
  saveEntries();
  render();
});

function loadEntries() {
  // Read any saved entries from the browser.
  const savedEntries = localStorage.getItem(STORAGE_KEY);

  if (!savedEntries) {
    return [];
  }

  try {
    return JSON.parse(savedEntries);
  } catch (error) {
    console.error("Could not parse saved entries.", error);
    return [];
  }
}

function saveEntries() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

function render() {
  renderSummary();
  renderEntries();
}

function renderSummary() {
  totalWorkoutsEl.textContent = entries.length;
  currentStreakEl.textContent = `${calculateCurrentStreak(entries)} days`;
  latestWaistEl.textContent = getLatestWaist(entries);
}

function renderEntries() {
  emptyState.style.display = entries.length === 0 ? "block" : "none";

  if (entries.length === 0) {
    entriesList.innerHTML = "";
    return;
  }

  const sortedEntries = [...entries].sort((a, b) => b.date.localeCompare(a.date));

  entriesList.innerHTML = sortedEntries
    .map((entry) => {
      return `
        <article class="entry-card">
          <div class="entry-card-header">
            <div>
              <h3>${escapeHtml(entry.date)}</h3>
              <div class="entry-meta">${escapeHtml(entry.dayType || "No day type")}</div>
            </div>
            <button class="delete-button" type="button" data-delete-id="${entry.id}">Delete</button>
          </div>
          <div class="metrics">
            ${metricTemplate("Pushups", entry.pushups)}
            ${metricTemplate("Triangle", entry.trianglePushups)}
            ${metricTemplate("Rows", entry.rows)}
            ${metricTemplate("Squats", entry.squats)}
            ${metricTemplate("Core", entry.core)}
            ${metricTemplate("Plank", entry.plank)}
            ${metricTemplate("Energy", entry.energy || "-")}
            ${metricTemplate("Waist", entry.waist || "-")}
          </div>
          <p class="notes">${escapeHtml(entry.notes || "No notes.")}</p>
        </article>
      `;
    })
    .join("");
}

function metricTemplate(label, value) {
  return `
    <div class="metric">
      <span>${label}</span>
      <strong>${escapeHtml(String(value))}</strong>
    </div>
  `;
}

function calculateCurrentStreak(entryList) {
  if (entryList.length === 0) {
    return 0;
  }

  const uniqueDates = [...new Set(entryList.map((entry) => entry.date))]
    .sort((a, b) => b.localeCompare(a));

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (new Date(uniqueDates[0]).toDateString() !== today.toDateString()) {
    return 0;
  }

  let streak = 0;
  let expectedDate = new Date(today);

  for (const dateString of uniqueDates) {
    const currentDate = new Date(dateString);
    currentDate.setHours(0, 0, 0, 0);

    if (currentDate.toDateString() !== expectedDate.toDateString()) {
      break;
    }

    streak += 1;
    expectedDate.setDate(expectedDate.getDate() - 1);
  }

  return streak;
}

function getLatestWaist(entryList) {
  const latestWithWaist = [...entryList]
    .sort((a, b) => b.date.localeCompare(a.date))
    .find((entry) => entry.waist);

  return latestWithWaist ? latestWithWaist.waist : "-";
}

function toNumber(value) {
  return Number(value) || 0;
}

function escapeHtml(value) {
  // Escape user text before inserting it into the page.
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
