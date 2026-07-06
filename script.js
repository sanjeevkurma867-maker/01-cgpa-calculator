const gradePoints = {
  "O": 10,
  "A+": 9,
  "A": 8,
  "B+": 7,
  "B": 6,
  "C": 5,
  "F": 0
};

const subjectBody = document.getElementById("subjectBody");
const addSubjectBtn = document.getElementById("addSubjectBtn");
const saveSemesterBtn = document.getElementById("saveSemesterBtn");

const semesterGpa = document.getElementById("semesterGpa");
const semesterGpaBottom = document.getElementById("semesterGpaBottom");
const semesterCredits = document.getElementById("semesterCredits");

const runningCgpa = document.getElementById("runningCgpa");
const totalCredits = document.getElementById("totalCredits");

const semesterHistory = document.getElementById("semesterHistory");
const clearHistoryBtn = document.getElementById("clearHistoryBtn");

const whatIfToggle = document.getElementById("whatIfToggle");
const whatIfContent = document.getElementById("whatIfContent");

const futureSemesters = document.getElementById("futureSemesters");
const futureCredits = document.getElementById("futureCredits");
const expectedGpa = document.getElementById("expectedGpa");

const projectionCurrent = document.getElementById("projectionCurrent");
const projectedCgpa = document.getElementById("projectedCgpa");
const projectionMessage = document.getElementById("projectionMessage");

const themeBtn = document.getElementById("themeBtn");

let semesters =
  JSON.parse(localStorage.getItem("gpaSemesters")) || [];


function addSubject(name = "", credits = 3, grade = "A") {
  const row = document.createElement("tr");

  row.innerHTML = `
    <td>
      <input
        type="text"
        class="subject-input"
        placeholder="e.g. Mathematics"
        value="${name}"
      />
    </td>

    <td>
      <input
        type="number"
        class="credit-input"
        min="1"
        max="10"
        value="${credits}"
      />
    </td>

    <td>
      <select class="grade-select">
        ${Object.keys(gradePoints)
          .map(
            g =>
              `<option value="${g}" ${
                g === grade ? "selected" : ""
              }>${g}</option>`
          )
          .join("")}
      </select>
    </td>

    <td class="points-cell">
      ${gradePoints[grade]}
    </td>

    <td>
      <button class="delete-btn">✕</button>
    </td>
  `;

  subjectBody.appendChild(row);

  row
    .querySelector(".credit-input")
    .addEventListener("input", calculateSemesterGpa);

  row
    .querySelector(".grade-select")
    .addEventListener("change", calculateSemesterGpa);

  row
    .querySelector(".delete-btn")
    .addEventListener("click", () => {
      row.remove();
      calculateSemesterGpa();
    });

  calculateSemesterGpa();
}


function calculateSemesterGpa() {
  const rows = subjectBody.querySelectorAll("tr");

  let totalWeightedPoints = 0;
  let credits = 0;

  rows.forEach(row => {
    const credit =
      Number(row.querySelector(".credit-input").value) || 0;

    const grade =
      row.querySelector(".grade-select").value;

    const point = gradePoints[grade];

    row.querySelector(".points-cell").textContent = point;

    totalWeightedPoints += credit * point;
    credits += credit;
  });

  const gpa =
    credits > 0 ? totalWeightedPoints / credits : 0;

  semesterGpa.textContent = gpa.toFixed(2);
  semesterGpaBottom.textContent = gpa.toFixed(2);
  semesterCredits.textContent = credits;

  return {
    gpa,
    credits
  };
}


function saveSemester() {
  const result = calculateSemesterGpa();

  if (result.credits === 0) {
    alert("Please add valid subject credits.");
    return;
  }

  semesters.push({
    gpa: result.gpa,
    credits: result.credits
  });

  localStorage.setItem(
    "gpaSemesters",
    JSON.stringify(semesters)
  );

  renderHistory();
  calculateCgpa();
}


function calculateCgpa() {
  let weightedTotal = 0;
  let credits = 0;

  semesters.forEach(semester => {
    weightedTotal += semester.gpa * semester.credits;
    credits += semester.credits;
  });

  const cgpa =
    credits > 0 ? weightedTotal / credits : 0;

  runningCgpa.textContent = cgpa.toFixed(2);
  totalCredits.textContent = credits;

  projectionCurrent.textContent = cgpa.toFixed(2);

  calculateProjection();

  return {
    cgpa,
    credits,
    weightedTotal
  };
}


function renderHistory() {
  semesterHistory.innerHTML = "";

  if (semesters.length === 0) {
    semesterHistory.innerHTML = `
      <p class="empty-message">
        No semesters saved yet.
      </p>
    `;
    return;
  }

  semesters.forEach((semester, index) => {
    const item = document.createElement("div");

    item.className = "history-item";

    item.innerHTML = `
      <div class="history-top">
        <strong>Semester ${index + 1}</strong>

        <button
          class="remove-semester"
          data-index="${index}"
        >
          Remove
        </button>
      </div>

      <p>
        GPA: ${semester.gpa.toFixed(2)}
        • Credits: ${semester.credits}
      </p>
    `;

    semesterHistory.appendChild(item);
  });

  document
    .querySelectorAll(".remove-semester")
    .forEach(button => {
      button.addEventListener("click", () => {
        const index = Number(button.dataset.index);

        semesters.splice(index, 1);

        localStorage.setItem(
          "gpaSemesters",
          JSON.stringify(semesters)
        );

        renderHistory();
        calculateCgpa();
      });
    });
}


function calculateProjection() {
  const current = calculateCurrentData();

  const numberOfSemesters =
    Number(futureSemesters.value) || 0;

  const creditsEachSemester =
    Number(futureCredits.value) || 0;

  let expected =
    Number(expectedGpa.value) || 0;

  if (expected > 10) expected = 10;
  if (expected < 0) expected = 0;

  const futureTotalCredits =
    numberOfSemesters * creditsEachSemester;

  const futureWeightedPoints =
    futureTotalCredits * expected;

  const finalCredits =
    current.credits + futureTotalCredits;

  const finalWeightedPoints =
    current.weightedTotal + futureWeightedPoints;

  const finalCgpa =
    finalCredits > 0
      ? finalWeightedPoints / finalCredits
      : 0;

  projectedCgpa.textContent = finalCgpa.toFixed(2);

  if (current.credits === 0) {
    projectionMessage.textContent =
      "Save at least one semester for a more accurate projection.";
  } else if (finalCgpa > current.cgpa) {
    projectionMessage.textContent =
      `You could improve your CGPA by ${
        (finalCgpa - current.cgpa).toFixed(2)
      } points.`;
  } else if (finalCgpa < current.cgpa) {
    projectionMessage.textContent =
      `Projected CGPA may decrease by ${
        (current.cgpa - finalCgpa).toFixed(2)
      } points.`;
  } else {
    projectionMessage.textContent =
      "Your projected CGPA remains unchanged.";
  }
}


function calculateCurrentData() {
  let weightedTotal = 0;
  let credits = 0;

  semesters.forEach(semester => {
    weightedTotal += semester.gpa * semester.credits;
    credits += semester.credits;
  });

  return {
    weightedTotal,
    credits,
    cgpa:
      credits > 0
        ? weightedTotal / credits
        : 0
  };
}


addSubjectBtn.addEventListener("click", () => {
  addSubject();
});


saveSemesterBtn.addEventListener("click", saveSemester);


clearHistoryBtn.addEventListener("click", () => {
  if (confirm("Clear all saved semesters?")) {
    semesters = [];

    localStorage.removeItem("gpaSemesters");

    renderHistory();
    calculateCgpa();
  }
});


whatIfToggle.addEventListener("change", () => {
  whatIfContent.classList.toggle(
    "hidden",
    !whatIfToggle.checked
  );

  calculateProjection();
});


futureSemesters.addEventListener(
  "input",
  calculateProjection
);

futureCredits.addEventListener(
  "input",
  calculateProjection
);

expectedGpa.addEventListener(
  "input",
  calculateProjection
);


themeBtn.addEventListener("click", () => {
  document.body.classList.toggle("dark");

  const isDark =
    document.body.classList.contains("dark");

  themeBtn.textContent =
    isDark ? "☀️ Light" : "🌙 Dark";
});


/* Initial subjects */

addSubject("Mathematics", 4, "A+");
addSubject("Data Structures", 4, "A");
addSubject("Database Systems", 3, "O");
addSubject("Machine Learning", 4, "A+");

renderHistory();
calculateCgpa();
calculateSemesterGpa();