const STUDENTS_JSON_URL =
  "https://gist.githubusercontent.com/harsh3195/b441881e0020817b84e34d27ba448418/raw/c4fde6f42310987a54ae1bc3d9b8bfbafac15617/demo-json-data.json";

let allStudents = [];
let currentSort = "default";

const searchInput = document.querySelector(".search-input");
const searchBtn = document.querySelector(".search-btn");
const sortButtons = Array.from(
  document.querySelectorAll(".sort-row .btn-black"),
);
const tableWrapper = document.querySelector(".table-wrapper");

// Preserve clean single-table template without any hardcoded rows
const defaultTableWrapperHtml = tableWrapper ? tableWrapper.innerHTML : "";

function getFullName(student) {
  return `${student.first_name || ""} ${student.last_name || ""}`.trim();
}

function getPassingLabel(student) {
  if (typeof student.passing === "boolean") {
    return student.passing ? "passing" : "failed";
  }
  if (typeof student.passing === "string") {
    const normalized = student.passing.trim().toLowerCase();
    return normalized === "passing" || normalized === "true"
      ? "passing"
      : "failed";
  }
  return student.passing ? "passing" : "failed";
}

function isPassingStudent(student) {
  return getPassingLabel(student) === "passing";
}

function getNormalizedGender(student) {
  return String(student.gender || "")
    .trim()
    .toLowerCase();
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&")
    .replace(/</g, "<")
    .replace(/>/g, ">")
    .replace(/"/g, '"')
    .replace(/'/g, "'");
}

function filterStudents(list, query) {
  const q = (query || "").trim().toLowerCase();
  if (!q) return [...list];

  return list.filter((student) => {
    const firstName = (student.first_name || "").toLowerCase();
    const lastName = (student.last_name || "").toLowerCase();
    const email = (student.email || "").toLowerCase();
    return firstName.includes(q) || lastName.includes(q) || email.includes(q);
  });
}

function sortStudents(list, sortMode) {
  const copy = [...list];

  switch (sortMode) {
    case "asc":
      return copy.sort((a, b) =>
        getFullName(a).localeCompare(getFullName(b), undefined, {
          sensitivity: "base",
        }),
      );
    case "desc":
      return copy.sort((a, b) =>
        getFullName(b).localeCompare(getFullName(a), undefined, {
          sensitivity: "base",
        }),
      );
    case "marks":
      return copy.sort((a, b) => Number(a.marks) - Number(b.marks));
    case "passing":
      return copy.filter((student) => isPassingStudent(student));
    case "class":
      return copy.sort((a, b) => Number(a.class) - Number(b.class));
    case "default":
    default:
      return copy;
  }
}

function buildRowHtml(student) {
  const fullName = getFullName(student);
  const passingText = getPassingLabel(student);
  const avatarSrc = student.img_src || student.image || "";

  const avatarHtml = avatarSrc
    ? `<img src="${escapeHtml(avatarSrc)}" alt="${escapeHtml(fullName)}" class="avatar" style="object-fit: cover;" />`
    : `<span class="avatar" aria-hidden="true">🤖</span>`;

  return `
    <tr class="data-row">
      <td class="col-id">${escapeHtml(student.id)}</td>
      <td class="col-name">
        <div class="student-cell">
          ${avatarHtml}
          <span>${escapeHtml(fullName)}</span>
        </div>
      </td>
      <td class="col-gender">${escapeHtml(student.gender)}</td>
      <td class="col-class">${escapeHtml(student.class)}</td>
      <td class="col-marks">${escapeHtml(student.marks)}</td>
      <td class="col-passing">${passingText}</td>
      <td class="col-email">${escapeHtml(student.email)}</td>
    </tr>
  `;
}

function buildGenderSectionHtml(title, studentsList) {
  const rowsHtml = studentsList.map(buildRowHtml).join("");

  return `
    <div class="gender-section">
      <h2 class="gender-heading">${escapeHtml(title)}</h2>
      <table class="student-table">
        <thead>
          <tr>
            <th class="col-id">ID</th>
            <th class="col-name">Name</th>
            <th class="col-gender">Gender</th>
            <th class="col-class">Class</th>
            <th class="col-marks">Marks</th>
            <th class="col-passing">Passing</th>
            <th class="col-email">Email</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml}
        </tbody>
      </table>
    </div>
  `;
}

function renderGenderTables(studentsList) {
  if (!tableWrapper) return;

  const femaleStudents = studentsList.filter(
    (student) => getNormalizedGender(student) === "female",
  );
  const maleStudents = studentsList.filter(
    (student) => getNormalizedGender(student) === "male",
  );

  tableWrapper.innerHTML =
    buildGenderSectionHtml("Female Students", femaleStudents) +
    buildGenderSectionHtml("Male Students", maleStudents);
}

function renderStudents() {
  if (!tableWrapper) return;

  const query = searchInput ? searchInput.value : "";
  const filtered = filterStudents(allStudents, query);

  if (currentSort === "gender") {
    renderGenderTables(filtered);
    return;
  }

  if (!tableWrapper.querySelector(".student-table")) {
    tableWrapper.innerHTML = defaultTableWrapperHtml;
  }

  const tbody = tableWrapper.querySelector(".student-table tbody");
  if (!tbody) return;

  const sorted = sortStudents(filtered, currentSort);
  tbody.innerHTML = sorted.map(buildRowHtml).join("");
}
//Sort mode detection based on button text
function detectSortMode(buttonText) {
  const text = buttonText.replace(/\s+/g, " ").trim().toLowerCase();
  if (text.includes("a→z") || text.includes("a->z")) return "asc";
  if (text.includes("z→a") || text.includes("z->a")) return "desc";
  if (text.includes("marks")) return "marks";
  if (text.includes("passing")) return "passing";
  if (text.includes("class")) return "class";
  if (text.includes("gender")) return "gender";
  return "default";
}

function setupEventListeners() {
  if (searchInput) {
    searchInput.addEventListener("input", renderStudents);
    searchInput.addEventListener("change", renderStudents);
  }

  if (searchBtn) {
    searchBtn.addEventListener("click", renderStudents);
  }

  sortButtons.forEach((btn) => {
    const mode = detectSortMode(btn.textContent);
    btn.addEventListener("click", () => {
      currentSort = mode;
      renderStudents();
    });
  });
}

async function fetchStudents() {
  try {
    const response = await fetch(STUDENTS_JSON_URL);
    if (!response.ok) {
      throw new Error(`Failed to fetch JSON: ${response.status}`);
    }
    const data = await response.json();
    allStudents = Array.isArray(data) ? data : [];
    renderStudents();
  } catch (error) {
    console.error("Error loading student data:", error);
    if (tableWrapper) {
      tableWrapper.innerHTML = `<p style="padding: 16px; font-size: 16px;">Unable to load student data right now.</p>`;
    }
  }
}

setupEventListeners();
fetchStudents();
