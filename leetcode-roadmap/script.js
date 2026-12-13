const storageKey = "PathWise-238-progress-v1";
try {
  if (localStorage.getItem(storageKey) === null && localStorage.getItem("pathwise-238-progress-v1") !== null) {
    localStorage.setItem(storageKey, localStorage.getItem("pathwise-238-progress-v1"));
  }
} catch (error) { /* storage unavailable: skip one-time migration */ }
const checkboxes = [...document.querySelectorAll("[data-concept]")];
const count = document.querySelector("#progress-count");
const fill = document.querySelector("#progress-fill");
const message = document.querySelector("#progress-message");
const warning = document.querySelector("#storage-warning");

function updateProgress() {
  const completed = checkboxes.filter((checkbox) => checkbox.checked).length;
  count.textContent = `${completed} / ${checkboxes.length}`;
  fill.style.width = `${(completed / checkboxes.length) * 100}%`;
  message.textContent = completed === checkboxes.length
    ? "You've completed the learning path!"
    : completed === 0 ? "Every expert starts somewhere." : "Keep going, you're making progress.";
}

try {
  const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
  if (Array.isArray(saved)) {
    checkboxes.forEach((checkbox) => { checkbox.checked = saved.includes(checkbox.dataset.concept); });
  }
} catch (error) {
  console.error("Could not read saved progress:", error);
  warning.hidden = false;
}

checkboxes.forEach((checkbox) => {
  checkbox.addEventListener("change", () => {
    updateProgress();
    try {
      localStorage.setItem(storageKey, JSON.stringify(
        checkboxes.filter((item) => item.checked).map((item) => item.dataset.concept),
      ));
    } catch (error) {
      console.error("Could not save progress:", error);
      warning.hidden = false;
    }
  });
});
updateProgress();

const numbers = [1, 2, 3, 4];
const buttons = [...document.querySelectorAll(".array-button")];
buttons.forEach((button) => {
  button.addEventListener("click", () => {
    const index = Number(button.dataset.index);
    const left = numbers.slice(0, index);
    const right = numbers.slice(index + 1);
    const product = (values) => values.reduce((total, value) => total * value, 1);
    const leftProduct = product(left);
    const rightProduct = product(right);
    buttons.forEach((item) => {
      const selected = item === button;
      item.classList.toggle("selected", selected);
      item.setAttribute("aria-pressed", String(selected));
    });
    document.querySelector("#left-product").textContent = leftProduct;
    document.querySelector("#right-product").textContent = rightProduct;
    document.querySelector("#result-product").textContent = leftProduct * rightProduct;
    const describe = (values) => values.length ? values.join(" × ") : "1 (empty side)";
    document.querySelector("#visual-explanation").textContent =
      `At index ${index}, exclude ${numbers[index]}: multiply ${describe(left)} by ${describe(right)}.`;
  });
});

const labFrame = document.querySelector("#labFrame");
const labOpen = document.querySelector("#labOpen");
if (labFrame) {
  const labSrc = window.location.protocol === "file:" ? "../Leetcode.html" : "visualizer.html";
  if (labFrame.getAttribute("src") !== labSrc) labFrame.setAttribute("src", labSrc);
  if (labOpen && labOpen.getAttribute("href") !== labSrc) labOpen.setAttribute("href", labSrc);
}
