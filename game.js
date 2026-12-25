
const TOTAL_SCREENS = 50;

const grid = document.getElementById("videoGrid");
const urlInput = document.getElementById("videoUrls");
const loadedCount = document.getElementById("loadedCount");
const timerDisplay = document.getElementById("timer");

let videoList = [];
let startTime = Date.now();
let timerInterval;

// Extract YouTube video ID
function getVideoId(input) {
  try {
    const url = new URL(input.trim());
    let id = "";

    if (url.hostname.includes("youtu.be")) {
      id = url.pathname.split("/")[1];
    } else if (url.searchParams.has("v")) {
      id = url.searchParams.get("v");
    } else {
      const parts = url.pathname.split("/").filter(Boolean);
      const index = parts.findIndex(part =>
        ["shorts", "embed", "live", "v"].includes(part)
      );

      if (index !== -1) id = parts[index + 1];
    }

    return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;

  } catch {
    return null;
  }
}

// Get video URLs
function getVideos() {
  const lines = urlInput.value
    .split(/\n/)
    .map(line => line.trim())
    .filter(Boolean);

  const ids = lines.map(getVideoId);

  if (!ids.length) {
    alert("Please paste a YouTube URL first!");
    return null;
  }

  if (ids.some(id => !id)) {
    alert("One or more YouTube URLs are invalid. Please check them.");
    return null;
  }

  return Array.from(
    { length: TOTAL_SCREENS },
    (_, i) => ids[i] || ids[0]
  );
}

// Create YouTube iframe
function createPlayer(card, id, muted) {
  const area = card.querySelector(".player-area");

  area.innerHTML = "";

  const iframe = document.createElement("iframe");

  const params = new URLSearchParams({
    autoplay: "1",
    mute: muted ? "1" : "0",
    controls: "1",
    playsinline: "1",
    rel: "0",
    enablejsapi: "1"
  });

  iframe.src =
    `https://www.youtube.com/embed/${id}?${params.toString()}`;

  iframe.title = "YouTube video player";
  iframe.allow =
    "autoplay; encrypted-media; picture-in-picture; fullscreen";
  iframe.allowFullscreen = true;
  iframe.referrerPolicy = "strict-origin-when-cross-origin";

  area.appendChild(iframe);
  updateCount();
}

// Create 50 screens
function createScreens() {
  const videos = getVideos();

  if (!videos) return;

  videoList = videos;
  grid.innerHTML = "";

  for (let i = 0; i < TOTAL_SCREENS; i++) {
    const card = document.createElement("div");
    card.className = "video-card";

    card.innerHTML = `
      <div class="video-title">
        Screen ${i + 1}
      </div>

      <div class="player-area">
        <div class="placeholder">
          <span>Screen ${i + 1}</span>
          <button class="play-button">▶ Play</button>
        </div>
      </div>

      <div class="card-actions">
        <button class="play-card">▶ Play</button>
        <button class="mute-card">🔇 Muted</button>
        <button class="stop-card">■ Stop</button>
      </div>
    `;

    const playBtn = card.querySelector(".play-card");
    const muteBtn = card.querySelector(".mute-card");
    const stopBtn = card.querySelector(".stop-card");
    const placeholderBtn = card.querySelector(".play-button");

    playBtn.addEventListener("click", () => {
      createPlayer(card, videoList[i], false);
    });

    placeholderBtn.addEventListener("click", () => {
      createPlayer(card, videoList[i], false);
    });

    muteBtn.addEventListener("click", () => {
      createPlayer(card, videoList[i], true);
    });

    stopBtn.addEventListener("click", () => {
      card.querySelector(".player-area").innerHTML = `
        <div class="placeholder">
          <span>Screen ${i + 1}</span>
          <button class="play-button">▶ Play</button>
        </div>
      `;

      card.querySelector(".play-button").addEventListener(
        "click",
        () => createPlayer(card, videoList[i], false)
      );

      updateCount();
    });

    grid.appendChild(card);
  }

  updateCount();
}

// Load all 50 muted
function loadAllMuted() {
  if (!videoList.length) {
    createScreens();
    if (!videoList.length) return;
  }

  const cards = document.querySelectorAll(".video-card");

  cards.forEach((card, i) => {
    createPlayer(card, videoList[i], true);
  });
}

// Stop all players
function stopAll() {
  document.querySelectorAll(".video-card").forEach((card, i) => {
    card.querySelector(".player-area").innerHTML = `
      <div class="placeholder">
        <span>Screen ${i + 1}</span>
        <button class="play-button">▶ Play</button>
      </div>
    `;

    card.querySelector(".play-button").addEventListener("click", () => {
      createPlayer(card, videoList[i], false);
    });
  });

  updateCount();
}

// Update loaded screen count
function updateCount() {
  const count = document.querySelectorAll(
    ".player-area iframe"
  ).length;

  loadedCount.textContent = count;
}

// Timer
timerInterval = setInterval(() => {
  const seconds = Math.floor((Date.now() - startTime) / 1000);
  timerDisplay.textContent = seconds + "s";
}, 1000);

// Buttons
document.getElementById("createBtn").addEventListener(
  "click",
  createScreens
);

document.getElementById("autoBtn").addEventListener(
  "click",
  loadAllMuted
);

document.getElementById("stopBtn").addEventListener(
  "click",
  stopAll
);

// Automatically prepare 50 empty screens
createScreens();
