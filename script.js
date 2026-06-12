const defaultConfig = {
  siteTitle: "B I N G O",
  description: "A configurable static bingo board.",
  boardId: "generic-bingo",
  headerImage: {
    src: "assets/header-placeholder.svg",
    alt: "Replace with image"
  },
  title: "Unofficial Closing Session Bingo",
  freeSpace: "FREE SPACE",
  colors: {
    primary: "#3327ff",
    primaryDark: "#2117c9",
    primarySoft: "#ebeaff",
    primaryFaint: "#f6f5ff",
    accent: "#76ebff",
    confetti: ["#3327ff", "#2117c9", "#ebeaff", "#ffffff", "#76ebff", "#ff6bc6"]
  },
  entries: []
};

const config = {
  ...defaultConfig,
  ...(window.BINGO_CONFIG || {}),
  headerImage: {
    ...defaultConfig.headerImage,
    ...((window.BINGO_CONFIG || {}).headerImage || {})
  },
  colors: {
    ...defaultConfig.colors,
    ...((window.BINGO_CONFIG || {}).colors || {})
  }
};

const BOARD_ENTRY_COUNT = 24;
const entries = Array.from({ length: BOARD_ENTRY_COUNT }, (_, index) => {
  return config.entries[index] || `Replace entry ${index + 1}`;
});
const STORAGE_KEY = `bingo-state-${config.boardId}`;
const FREE_SPACE = config.freeSpace;
const FREE_SPACE_INDEX = 12;
const lineSets = [
  [0, 1, 2, 3, 4],
  [5, 6, 7, 8, 9],
  [10, 11, 12, 13, 14],
  [15, 16, 17, 18, 19],
  [20, 21, 22, 23, 24],
  [0, 5, 10, 15, 20],
  [1, 6, 11, 16, 21],
  [2, 7, 12, 17, 22],
  [3, 8, 13, 18, 23],
  [4, 9, 14, 19, 24],
  [0, 6, 12, 18, 24],
  [4, 8, 12, 16, 20]
];

const headerImage = document.querySelector("#header-image");
const bingoTitle = document.querySelector("#bingo-title");
const board = document.querySelector("#bingo-board");
const progressText = document.querySelector("#progress-text");
const resetButton = document.querySelector("#reset-board");
const winToast = document.querySelector("#win-toast");
const confettiLayer = document.querySelector("#confetti-layer");
const confettiColors =
  Array.isArray(config.colors.confetti) && config.colors.confetti.length > 0
    ? config.colors.confetti
    : defaultConfig.colors.confetti;

function hexToRgb(hex) {
  const normalizedHex = hex.replace("#", "");

  if (!/^[0-9a-f]{6}$/i.test(normalizedHex)) {
    return "51, 39, 255";
  }

  const value = Number.parseInt(normalizedHex, 16);
  const red = (value >> 16) & 255;
  const green = (value >> 8) & 255;
  const blue = value & 255;

  return `${red}, ${green}, ${blue}`;
}

function applyConfig() {
  document.title = config.siteTitle;
  document
    .querySelector('meta[name="description"]')
    ?.setAttribute("content", config.description);

  headerImage.src = config.headerImage.src;
  headerImage.alt = config.headerImage.alt;
  bingoTitle.textContent = "";

  const titleEmphasis = document.createElement("em");
  titleEmphasis.textContent = config.title;
  bingoTitle.append(titleEmphasis);

  const root = document.documentElement;
  root.style.setProperty("--brand-primary", config.colors.primary);
  root.style.setProperty("--brand-primary-dark", config.colors.primaryDark);
  root.style.setProperty("--brand-primary-soft", config.colors.primarySoft);
  root.style.setProperty("--brand-primary-faint", config.colors.primaryFaint);
  root.style.setProperty("--brand-accent", config.colors.accent);
  root.style.setProperty("--brand-primary-rgb", hexToRgb(config.colors.primary));
  root.style.setProperty("--brand-accent-rgb", hexToRgb(config.colors.accent));
}

function shuffle(items) {
  const copy = [...items];

  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }

  return copy;
}

function createState() {
  const boardEntries = shuffle(entries);
  boardEntries.splice(FREE_SPACE_INDEX, 0, FREE_SPACE);

  const marked = Array(boardEntries.length).fill(false);
  marked[FREE_SPACE_INDEX] = true;

  return {
    entries: boardEntries,
    marked,
    completedLines: []
  };
}

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));

    if (
      saved &&
      Array.isArray(saved.entries) &&
      Array.isArray(saved.marked) &&
      saved.entries.length === entries.length + 1 &&
      saved.entries[FREE_SPACE_INDEX] === FREE_SPACE &&
      saved.marked.length === entries.length + 1 &&
      Array.isArray(saved.completedLines)
    ) {
      return saved;
    }
  } catch {
    localStorage.removeItem(STORAGE_KEY);
  }

  return createState();
}

let state = loadState();

applyConfig();

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

saveState();

function updateProgress() {
  const markedCount = state.marked.filter(Boolean).length;
  progressText.textContent = `${markedCount} of ${entries.length + 1} marked`;
}

function getLineKey(line) {
  return line.join("-");
}

function getCompletedLines() {
  return lineSets.filter((line) => line.every((index) => state.marked[index]));
}

function throwConfetti() {
  const pieceCount = 160;

  confettiLayer.innerHTML = "";
  confettiLayer.classList.add("is-active");

  for (let index = 0; index < pieceCount; index += 1) {
    const piece = document.createElement("span");
    const size = 7 + Math.random() * 12;
    const drift = (Math.random() - 0.5) * 76;
    const rotation = 360 + Math.random() * 900;
    const duration = 1500 + Math.random() * 1400;
    const delay = Math.random() * 360;

    piece.className = "confetti-piece";
    piece.style.setProperty("--x", `${Math.random() * 100}vw`);
    piece.style.setProperty("--drift", `${drift}vw`);
    piece.style.setProperty("--fall-rotation", `${rotation}deg`);
    piece.style.setProperty("--size", `${size}px`);
    piece.style.setProperty("--duration", `${duration}ms`);
    piece.style.setProperty("--delay", `${delay}ms`);
    piece.style.setProperty(
      "--color",
      confettiColors[index % confettiColors.length]
    );

    if (index % 5 === 0) {
      piece.classList.add("is-streamer");
    }

    confettiLayer.append(piece);
  }

  window.setTimeout(() => {
    confettiLayer.classList.remove("is-active");
    confettiLayer.innerHTML = "";
  }, 3600);
}

function celebrateLine(line) {
  const cells = [...board.querySelectorAll(".bingo-cell")];

  throwConfetti();

  line.forEach((index, order) => {
    const cell = cells[index];
    cell.classList.remove("is-winning");
    cell.style.setProperty("--win-delay", `${order * 90}ms`);

    requestAnimationFrame(() => {
      cell.classList.add("is-winning");
    });
  });

  winToast.classList.remove("is-visible");
  requestAnimationFrame(() => {
    winToast.classList.add("is-visible");
  });

  window.setTimeout(() => {
    line.forEach((index) => cells[index].classList.remove("is-winning"));
    winToast.classList.remove("is-visible");
  }, 1800);
}

function checkForNewBingos() {
  const previousLines = new Set(state.completedLines);
  const completedLines = getCompletedLines();
  const newLines = completedLines.filter((line) => {
    return !previousLines.has(getLineKey(line));
  });

  state.completedLines = completedLines.map(getLineKey);

  newLines.forEach((line, index) => {
    window.setTimeout(() => celebrateLine(line), index * 420);
  });
}

function renderBoard() {
  board.innerHTML = "";

  state.entries.forEach((entry, index) => {
    const isFreeSpace = index === FREE_SPACE_INDEX;
    const cell = document.createElement("button");
    cell.type = "button";
    cell.className = "bingo-cell";
    cell.setAttribute("aria-pressed", String(state.marked[index]));
    cell.disabled = isFreeSpace;

    if (state.marked[index]) {
      cell.classList.add("is-marked");
    }

    const label = document.createElement("span");
    label.className = "cell-text";
    label.textContent = entry;
    cell.append(label);

    if (!isFreeSpace) {
      cell.addEventListener("click", () => {
        state.marked[index] = !state.marked[index];
        cell.classList.toggle("is-marked", state.marked[index]);
        cell.setAttribute("aria-pressed", String(state.marked[index]));
        updateProgress();
        checkForNewBingos();
        saveState();
      });
    }

    board.append(cell);
  });

  updateProgress();
}

resetButton.addEventListener("click", () => {
  state = createState();
  saveState();
  renderBoard();
});

renderBoard();
