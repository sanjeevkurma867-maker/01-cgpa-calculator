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

const addFutureSemesterBtn =
  document.getElementById("addFutureSemesterBtn");

const futureSemestersContainer =
  document.getElementById("futureSemestersContainer");

const projectionCurrent =
  document.getElementById("projectionCurrent");

const projectedCgpa =
  document.getElementById("projectedCgpa");

const projectionMessage =
  document.getElementById("projectionMessage");

const themeBtn = document.getElementById("themeBtn");

let semesters =
  JSON.parse(localStorage.getItem("gpaSemesters")) || [];

let futureSemesterCount = 0;


function gradeOptions(selectedGrade = "A") {
  return Object.keys(gradePoints)
    .map(
      grade => `
        <option
          value="${grade}"
          ${grade === selectedGrade ? "selected" : ""}
        >
          ${grade}
        </option>
      `
    )
    .join("");
}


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
        ${gradeOptions(grade)}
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


function calculateCgpa() {
  const current = calculateCurrentData();

  runningCgpa.textContent =
    current.cgpa.toFixed(2);

  totalCredits.textContent =
    current.credits;

  projectionCurrent.textContent =
    current.cgpa.toFixed(2);

  calculateProjection();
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


function addFutureSemester() {
  futureSemesterCount++;

  const semesterCard = document.createElement("div");

  semesterCard.className = "future-semester-card";

  semesterCard.innerHTML = `
    <div class="future-semester-header">
      <h3>
        Future Semester
        <span class="future-semester-number"></span>
      </h3>

      <div class="future-header-actions">
        <button class="add-future-subject-btn">
          + Add Subject
        </button>

        <button class="remove-future-semester-btn">
          Remove Semester
        </button>
      </div>
    </div>

    <div class="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>Subject</th>
            <th>Credits</th>
            <th>Expected Grade</th>
            <th>Points</th>
            <th></th>
          </tr>
        </thead>

        <tbody class="future-subject-body"></tbody>
      </table>
    </div>

    <div class="future-semester-result">
      <div>
        <span>Semester Credits</span>
        <strong class="future-semester-credits">
          0
        </strong>
      </div>

      <div>
        <span>Calculated GPA</span>
        <strong class="future-semester-gpa">
          0.00
        </strong>
      </div>
    </div>
  `;

  futureSemestersContainer.appendChild(semesterCard);

  semesterCard
    .querySelector(".add-future-subject-btn")
    .addEventListener("click", () => {
      addFutureSubject(semesterCard);
    });

  semesterCard
    .querySelector(".remove-future-semester-btn")
    .addEventListener("click", () => {
      semesterCard.remove();
      renumberFutureSemesters();
      calculateProjection();
    });

  addFutureSubject(
    semesterCard,
    "Future Subject 1",
    3,
    "A"
  );

  addFutureSubject(
    semesterCard,
    "Future Subject 2",
    3,
    "A+"
  );

  addFutureSubject(
    semesterCard,
    "Future Subject 3",
    4,
    "B+"
  );

  renumberFutureSemesters();
  calculateFutureSemester(semesterCard);
}


function addFutureSubject(
  semesterCard,
  name = "",
  credits = 3,
  grade = "A"
) {
  const tbody =
    semesterCard.querySelector(".future-subject-body");

  const row = document.createElement("tr");

  row.innerHTML = `
    <td>
      <input
        type="text"
        class="future-subject-input"
        placeholder="e.g. Artificial Intelligence"
        value="${name}"
      />
    </td>

    <td>
      <input
        type="number"
        class="future-credit-input"
        min="1"
        max="10"
        value="${credits}"
      />
    </td>

    <td>
      <select class="future-grade-select">
        ${gradeOptions(grade)}
      </select>
    </td>

    <td class="future-points-cell">
      ${gradePoints[grade]}
    </td>

    <td>
      <button class="delete-btn">
        ✕
      </button>
    </td>
  `;

  tbody.appendChild(row);

  row
    .querySelector(".future-credit-input")
    .addEventListener("input", () => {
      calculateFutureSemester(semesterCard);
    });

  row
    .querySelector(".future-grade-select")
    .addEventListener("change", () => {
      calculateFutureSemester(semesterCard);
    });

  row
    .querySelector(".delete-btn")
    .addEventListener("click", () => {
      row.remove();
      calculateFutureSemester(semesterCard);
    });

  calculateFutureSemester(semesterCard);
}


function calculateFutureSemester(semesterCard) {
  const rows =
    semesterCard.querySelectorAll(
      ".future-subject-body tr"
    );

  let weightedPoints = 0;
  let credits = 0;

  rows.forEach(row => {
    const credit =
      Number(
        row.querySelector(".future-credit-input").value
      ) || 0;

    const grade =
      row.querySelector(".future-grade-select").value;

    const point =
      gradePoints[grade];

    row.querySelector(
      ".future-points-cell"
    ).textContent = point;

    weightedPoints += credit * point;
    credits += credit;
  });

  const gpa =
    credits > 0
      ? weightedPoints / credits
      : 0;

  semesterCard.querySelector(
    ".future-semester-credits"
  ).textContent = credits;

  semesterCard.querySelector(
    ".future-semester-gpa"
  ).textContent = gpa.toFixed(2);

  calculateProjection();

  return {
    weightedPoints,
    credits,
    gpa
  };
}


function renumberFutureSemesters() {
  const cards =
    futureSemestersContainer.querySelectorAll(
      ".future-semester-card"
    );

  cards.forEach((card, index) => {
    card.querySelector(
      ".future-semester-number"
    ).textContent = index + 1;
  });
}


function calculateProjection() {
  const current = calculateCurrentData();

  let futureWeightedPoints = 0;
  let futureCredits = 0;

  const cards =
    futureSemestersContainer.querySelectorAll(
      ".future-semester-card"
    );

  cards.forEach(card => {
    const rows =
      card.querySelectorAll(
        ".future-subject-body tr"
      );

    let semesterWeightedPoints = 0;
    let semesterCreditsValue = 0;

    rows.forEach(row => {
      const credit =
        Number(
          row.querySelector(
            ".future-credit-input"
          ).value
        ) || 0;

      const grade =
        row.querySelector(
          ".future-grade-select"
        ).value;

      const point =
        gradePoints[grade];

      semesterWeightedPoints +=
        credit * point;

      semesterCreditsValue += credit;
    });

    const semesterGpaValue =
      semesterCreditsValue > 0
        ? semesterWeightedPoints /
          semesterCreditsValue
        : 0;

    card.querySelector(
      ".future-semester-credits"
    ).textContent =
      semesterCreditsValue;

    card.querySelector(
      ".future-semester-gpa"
    ).textContent =
      semesterGpaValue.toFixed(2);

    futureWeightedPoints +=
      semesterWeightedPoints;

    futureCredits +=
      semesterCreditsValue;
  });

  const finalCredits =
    current.credits + futureCredits;

  const finalWeightedPoints =
    current.weightedTotal +
    futureWeightedPoints;

  const finalCgpa =
    finalCredits > 0
      ? finalWeightedPoints / finalCredits
      : 0;

  projectionCurrent.textContent =
    current.cgpa.toFixed(2);

  projectedCgpa.textContent =
    finalCgpa.toFixed(2);

  if (cards.length === 0) {
    projectionMessage.textContent =
      "Add a future semester and simulate subject grades.";
  } else if (current.credits === 0) {
    projectionMessage.textContent =
      "Future semester GPAs are calculated subject-by-subject. Save completed semesters for a full CGPA projection.";
  } else if (finalCgpa > current.cgpa) {
    projectionMessage.textContent =
      `Based on your simulated subject grades, ` +
      `your CGPA could improve by ` +
      `${(finalCgpa - current.cgpa).toFixed(2)} points.`;
  } else if (finalCgpa < current.cgpa) {
    projectionMessage.textContent =
      `Based on your simulated subject grades, ` +
      `your CGPA may decrease by ` +
      `${(current.cgpa - finalCgpa).toFixed(2)} points.`;
  } else {
    projectionMessage.textContent =
      "Your projected CGPA remains unchanged.";
  }
}


addSubjectBtn.addEventListener("click", () => {
  addSubject();
});


saveSemesterBtn.addEventListener(
  "click",
  saveSemester
);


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

  if (
    whatIfToggle.checked &&
    futureSemestersContainer.children.length === 0
  ) {
    addFutureSemester();
  }

  calculateProjection();
});


addFutureSemesterBtn.addEventListener(
  "click",
  addFutureSemester
);


themeBtn.addEventListener("click", () => {
  document.body.classList.toggle("dark");

  const isDark =
    document.body.classList.contains("dark");

  themeBtn.textContent =
    isDark ? "☀️ Light" : "🌙 Dark";
});


/* Initial current semester subjects */

addSubject("Mathematics", 4, "A+");
addSubject("Data Structures", 4, "A");
addSubject("Database Systems", 3, "O");
addSubject("Machine Learning", 4, "A+");

renderHistory();
calculateCgpa();
calculateSemesterGpa();