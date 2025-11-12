const arabicEl = document.getElementById("arabic");
const englishEl = document.getElementById("english");
const referenceEl = document.getElementById("reference");
const tafsirEl = document.getElementById("tafsir");
const loadingEl = document.getElementById("loading");
const saveBtn = document.getElementById("saveVerse");
const toggleBtn = document.getElementById("toggleSaved");
const savedPanel = document.getElementById("savedPanel");
const savedList = document.getElementById("savedVerses");

let savedVerses = JSON.parse(localStorage.getItem("savedVerses") || "[]");
renderSavedVerses();

async function fetchVerse() {
  try {
    loadingEl.style.display = "block";

    const randomAyah = Math.floor(Math.random() * 6236) + 1;

    const verseResponse = await fetch(`https://api.alquran.cloud/v1/ayah/${randomAyah}/editions/ar.alafasy,en.asad`);
    const verseData = await verseResponse.json();
    const arabicVerse = verseData.data[0];
    const englishVerse = verseData.data[1];

    const surahNumber = arabicVerse.surah.number;
    const ayahNumber = arabicVerse.numberInSurah;

    const tafsirResponse = await fetch(`https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@main/tafsir/en-al-jalalayn/${surahNumber}/${ayahNumber}.json`);
    const tafsirData = await tafsirResponse.json();

    arabicEl.textContent = arabicVerse.text;
    englishEl.textContent = englishVerse.text;
    referenceEl.textContent = `Surah ${arabicVerse.surah.englishName} (${surahNumber}) - Ayah ${ayahNumber}`;
    tafsirEl.textContent = `Tafsir: ${tafsirData.text}`;

    loadingEl.style.display = "none";
  } catch (error) {
    console.error(error);
    englishEl.textContent = "Could not load verse. Please check your connection.";
    tafsirEl.textContent = "";
    loadingEl.style.display = "none";
  }
}

// Save verse
saveBtn.addEventListener("click", () => {
  const verse = {
    arabic: arabicEl.textContent,
    english: englishEl.textContent,
    reference: referenceEl.textContent,
    tafsir: tafsirEl.textContent
  };

  if (!savedVerses.some(v => v.reference === verse.reference)) {
    savedVerses.push(verse);
    localStorage.setItem("savedVerses", JSON.stringify(savedVerses));
    renderSavedVerses();
  }
});

// Toggle saved panel visibility
toggleBtn.addEventListener("click", () => {
  savedPanel.classList.toggle("hidden");
});

// Render saved verses with delete buttons
function renderSavedVerses() {
  savedList.innerHTML = "";
  savedVerses.forEach((v, index) => {
    const li = document.createElement("li");
    li.innerHTML = `
      <strong>${v.reference}</strong><br>${v.arabic}<br>${v.english}<br>${v.tafsir}
      <button class="deleteVerse">❌</button>
    `;
    // Delete button
    li.querySelector("button.deleteVerse").addEventListener("click", () => {
      savedVerses.splice(index, 1);
      localStorage.setItem("savedVerses", JSON.stringify(savedVerses));
      renderSavedVerses();
    });
    savedList.appendChild(li);
  });
}

// Load a verse on tab open
fetchVerse();
