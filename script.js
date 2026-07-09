const FETCH_API_URL = "https://www.randomnumberapi.com/api/v1.0/random?min=10&max=100&count=15";
const SUBMIT_API_URL = "https://jsonplaceholder.typicode.com/posts";
const SORT_DELAY_MS = 150;
const fetchBtn = document.getElementById("fetchBtn");
const sortBtn = document.getElementById("sortBtn");
const statusEl = document.getElementById("status");
const barContainer = document.getElementById("barContainer");

let currentData = [];
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}async function fetchData() {
  statusEl.textContent = "Fetching data...";
  fetchBtn.disabled = true;
  sortBtn.disabled = true;

  try {
    const response = await fetch(FETCH_API_URL);

    if (!response.ok) {
      throw new Error(API responded with status ${response.status});
    }

    const data = await response.json();
    currentData = data;
    renderBars(currentData);
    statusEl.textContent = "Data loaded. Ready to sort.";
    sortBtn.disabled = false;

  } catch (error) {
    statusEl.textContent = "";
    currentData = [45, 12, 78, 34, 90, 23, 67, 5, 88, 41];
    renderBars(currentData);
    sortBtn.disabled = false;
    console.warn("", error.message);
  } finally {
    fetchBtn.disabled = false;
  }}
function renderBars(dataArray) {
  barContainer.innerHTML = ""; 

  const maxValue = Math.max(...dataArray);

  dataArray.forEach((value, index) => {
    const bar = document.createElement("div");
    bar.classList.add("bar");
    bar.id = bar-${index};
    bar.style.height = ${(value / maxValue) * 100}%;
    bar.innerHTML = <span>${value}</span>;
    barContainer.appendChild(bar);
  });}
function updateBar(index, value, maxValue) {
  const bar = document.getElementById(bar-${index});
  bar.style.height = ${(value / maxValue) * 100}%;
  bar.querySelector("span").textContent = value;
}
async function bubbleSortVisual(arr) {
  const maxValue = Math.max(...arr);
  const n = arr.length;

  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - i - 1; j++) {

      const barA = document.getElementById(bar-${j});
      const barB = document.getElementById(bar-${j + 1});
      barA.classList.add("comparing");
      barB.classList.add("comparing");

      await sleep(SORT_DELAY_MS);

      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        updateBar(j, arr[j], maxValue);
        updateBar(j + 1, arr[j + 1], maxValue);
        await sleep(SORT_DELAY_MS);
      }

      barA.classList.remove("comparing");
      barB.classList.remove("comparing");
    }
    
    document.getElementById(bar-${n - i - 1}).classList.add("sorted");
  }
  document.getElementById("bar-0").classList.add("sorted");

  return arr;
}
async function submitResults(sortedArray) {
  try {
    const response = await fetch(SUBMIT_API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sortedArray: sortedArray,
        status: "success",
        completedAt: new Date().toISOString()
      })
    });

    if (!response.ok) {
      throw new Error(Submit failed with status ${response.status});
    }

    statusEl.textContent = "Sorting complete! Results submitted successfully.";

  } catch (error) {
    statusEl.textContent = "Sorting complete, but result submission failed.";
    console.warn("POST failed:", error.message);
  }
}

async function handleSort() {
  sortBtn.disabled = true;
  fetchBtn.disabled = true;
  statusEl.textContent = "Sorting in progress...";

  try {
    const sorted = await bubbleSortVisual([...currentData]);
    currentData = sorted;
    await submitResults(sorted);
  } catch (error) {
    statusEl.textContent = "Something went wrong during sorting.";
    console.warn("Sort error:", error.message);
  } finally {
    fetchBtn.disabled = false;
  }
}

fetchBtn.addEventListener("click", fetchData);
sortBtn.addEventListener("click", handleSort);