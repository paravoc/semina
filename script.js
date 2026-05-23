const topicCheckboxes = Array.from(document.querySelectorAll("[data-topic]"));
const progressBar = document.getElementById("progressBar");
const progressText = document.getElementById("progressText");
const searchInput = document.getElementById("searchInput");
const imageGrid = document.getElementById("imageGrid");
const galleryCount = document.getElementById("galleryCount");
const modal = document.getElementById("imageModal");
const modalImage = document.getElementById("modalImage");
const modalTitle = document.getElementById("modalTitle");
const closeModal = document.getElementById("closeModal");
const flashcardGrid = document.getElementById("flashcardGrid");

const variantTags = ["условия", "вариант", "аналитическая геометрия", "прямые", "плоскости", "коники"];

const materials = [
  ...Array.from({ length: 24 }, (_, index) => ({
    kind: "variant",
    title: `Условия: вариант ${index + 1}`,
    description: "Оригинальная страница из Word-файла с 6 задачами.",
    src: `assets/variants/image${index + 1}.png`,
    tags: variantTags,
  })),
  {
    kind: "solution",
    title: "Решения: вариант 1",
    description: "Полная страница решений для варианта 1.",
    src: "photo_1_2026-05-23_22-06-40.jpg",
    tags: ["решение", "вариант 1", "эллипс", "проекция", "угол"],
  },
  {
    kind: "solution",
    title: "Подробный разбор задачи 1",
    description: "Пошаговая схема: параллельность прямых и расстояние.",
    src: "photo_2_2026-05-23_22-06-40.jpg",
    tags: ["решение", "задача 1", "прямые", "расстояние"],
  },
  ...Array.from({ length: 11 }, (_, index) => ({
    kind: "solution",
    title: `Решения: вариант ${index + 2}`,
    description: `Страница решений для варианта ${index + 2}.`,
    src: `photo_${index + 3}_2026-05-23_22-06-40.jpg`,
    tags: ["решение", `вариант ${index + 2}`, "аналитическая геометрия"],
  })),
  {
    kind: "memo",
    title: "Памятка по линейной алгебре: часть 1",
    description: "Матрицы, определители, операции и базовые формулы.",
    src: "photo_14_2026-05-23_22-06-40.jpg",
    tags: ["памятка", "линейная алгебра", "матрицы", "определители"],
  },
  {
    kind: "memo",
    title: "Памятка по линейной алгебре: часть 2",
    description: "Системы, ранг, метод Гаусса и повторение формул.",
    src: "photo_15_2026-05-23_22-06-40.jpg",
    tags: ["памятка", "линейная алгебра", "системы", "ранг"],
  },
];

const flashcards = [
  {
    question: "Как получить направляющий вектор прямой Ax + By + C = 0?",
    answer: "Можно взять s = (-B, A). Нормальный вектор этой прямой: n = (A, B).",
  },
  {
    question: "Формула расстояния от точки до прямой на плоскости?",
    answer: "ρ = |Ax₀ + By₀ + C| / √(A² + B²).",
  },
  {
    question: "Как найти проекцию точки P на прямую r = M₀ + ts?",
    answer: "t = ((P - M₀) · s) / (s · s), затем H = M₀ + ts.",
  },
  {
    question: "Как найти нормаль к грани ABC?",
    answer: "Построить AB и AC, затем взять векторное произведение n = AB × AC.",
  },
  {
    question: "Формула угла между плоскостями?",
    answer: "cos φ = |n₁ · n₂| / (|n₁||n₂|), где n₁ и n₂ - нормали плоскостей.",
  },
  {
    question: "Как отразить точку M относительно плоскости Ax + By + Cz + D = 0?",
    answer: "M' = M - 2((n · M + D) / |n|²)n, где n = (A, B, C).",
  },
  {
    question: "Чем отличаются c² для эллипса и гиперболы?",
    answer: "Для эллипса c² = a² - b². Для гиперболы c² = a² + b².",
  },
  {
    question: "Касательная к эллипсу x²/a² + y²/b² = 1 в точке (x₀, y₀)?",
    answer: "xx₀/a² + yy₀/b² = 1.",
  },
  {
    question: "Что происходит с лучом, вышедшим из фокуса эллипса?",
    answer: "После отражения от эллипса он проходит через второй фокус.",
  },
  {
    question: "Когда система линейных уравнений имеет единственное решение?",
    answer: "Для квадратной системы - когда det A ≠ 0. В общем случае смотрят ранги основной и расширенной матриц.",
  },
];

let activeFilter = "all";
let timerSeconds = 25 * 60;
let timerId = null;

function normalizeText(value) {
  return value.toLowerCase().replaceAll("ё", "е");
}

function storageGet(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function storageSet(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    return false;
  }
  return true;
}

function updateProgress() {
  const total = topicCheckboxes.length;
  const done = topicCheckboxes.filter((checkbox) => checkbox.checked).length;
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);
  progressBar.style.width = `${percent}%`;
  progressText.textContent = `${done} из ${total} тем закрыто`;
}

function loadProgress() {
  topicCheckboxes.forEach((checkbox) => {
    const key = `exam-topic:${checkbox.dataset.topic}`;
    checkbox.checked = storageGet(key) === "done";
    checkbox.addEventListener("change", () => {
      storageSet(key, checkbox.checked ? "done" : "open");
      updateProgress();
    });
  });
  updateProgress();
}

function materialMatches(material, query) {
  if (activeFilter !== "all" && material.kind !== activeFilter) {
    return false;
  }
  if (!query) {
    return true;
  }
  const haystack = normalizeText([
    material.title,
    material.description,
    material.kind,
    material.tags.join(" "),
  ].join(" "));
  return haystack.includes(query);
}

function renderGallery() {
  const query = normalizeText(searchInput.value.trim());
  const visible = materials.filter((material) => materialMatches(material, query));

  imageGrid.innerHTML = visible.map((material) => `
    <article class="image-card" data-kind="${material.kind}">
      <button type="button" data-image="${material.src}" data-title="${material.title}">
        <img src="${material.src}" alt="${material.title}" loading="lazy">
      </button>
      <div>
        <h3>${material.title}</h3>
        <p>${material.description}</p>
      </div>
      <div class="tag-row">
        ${material.tags.slice(0, 4).map((tag) => `<span class="tag">${tag}</span>`).join("")}
      </div>
    </article>
  `).join("");

  galleryCount.textContent = `${visible.length} из ${materials.length} материалов`;

  imageGrid.querySelectorAll("[data-image]").forEach((button) => {
    button.addEventListener("click", () => openImage(button.dataset.image, button.dataset.title));
  });
}

function filterStaticContent() {
  const query = normalizeText(searchInput.value.trim());
  document.querySelectorAll(".searchable").forEach((element) => {
    if (!query) {
      element.classList.remove("hidden-by-search");
      return;
    }
    const source = normalizeText(`${element.dataset.search || ""} ${element.textContent}`);
    element.classList.toggle("hidden-by-search", !source.includes(query));
  });
}

function openImage(src, title) {
  modalImage.src = src;
  modalImage.alt = title;
  modalTitle.textContent = title;
  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");
}

function closeImage() {
  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");
  modalImage.src = "";
}

function renderFlashcards(cards = flashcards) {
  flashcardGrid.innerHTML = cards.map((card, index) => `
    <article class="flashcard searchable" data-search="${card.question} ${card.answer}">
      <h3>${index + 1}. ${card.question}</h3>
      <button type="button" data-card-toggle>Показать ответ</button>
      <p class="answer">${card.answer}</p>
    </article>
  `).join("");

  flashcardGrid.querySelectorAll("[data-card-toggle]").forEach((button) => {
    button.addEventListener("click", () => {
      const card = button.closest(".flashcard");
      card.classList.toggle("is-open");
      button.textContent = card.classList.contains("is-open") ? "Скрыть ответ" : "Показать ответ";
    });
  });
}

function shuffleFlashcards() {
  const shuffled = [...flashcards].sort(() => Math.random() - 0.5);
  renderFlashcards(shuffled);
  filterStaticContent();
}

function showAllAnswers() {
  document.querySelectorAll(".flashcard").forEach((card) => card.classList.add("is-open"));
  document.querySelectorAll("[data-card-toggle]").forEach((button) => {
    button.textContent = "Скрыть ответ";
  });
}

function updateTimerDisplay() {
  const minutes = String(Math.floor(timerSeconds / 60)).padStart(2, "0");
  const seconds = String(timerSeconds % 60).padStart(2, "0");
  document.getElementById("timerDisplay").textContent = `${minutes}:${seconds}`;
}

function startTimer() {
  if (timerId) {
    return;
  }
  timerId = window.setInterval(() => {
    timerSeconds = Math.max(0, timerSeconds - 1);
    updateTimerDisplay();
    if (timerSeconds === 0) {
      window.clearInterval(timerId);
      timerId = null;
    }
  }, 1000);
}

function pauseTimer() {
  window.clearInterval(timerId);
  timerId = null;
}

function resetTimer() {
  pauseTimer();
  timerSeconds = 25 * 60;
  updateTimerDisplay();
}

document.querySelectorAll(".filter-button").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".filter-button").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    activeFilter = button.dataset.filter;
    renderGallery();
  });
});

searchInput.addEventListener("input", () => {
  filterStaticContent();
  renderGallery();
});

closeModal.addEventListener("click", closeImage);
modal.addEventListener("click", (event) => {
  if (event.target === modal) {
    closeImage();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeImage();
  }
});

document.getElementById("shuffleCards").addEventListener("click", shuffleFlashcards);
document.getElementById("showAllAnswers").addEventListener("click", showAllAnswers);
document.getElementById("startTimer").addEventListener("click", startTimer);
document.getElementById("pauseTimer").addEventListener("click", pauseTimer);
document.getElementById("resetTimer").addEventListener("click", resetTimer);

loadProgress();
renderGallery();
renderFlashcards();
updateTimerDisplay();
