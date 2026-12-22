const $ = id => document.getElementById(id);

// ==================================
// DATABASE - INDEXED DB
// ==================================

let db;

function openDatabase() {
return new Promise((resolve, reject) => {
const request = indexedDB.open("AURA_FILM_STUDIO", 1);

    request.onupgradeneeded = event => {
        const database = event.target.result;

        if (!database.objectStoreNames.contains("characters")) {
            database.createObjectStore("characters", {
                keyPath: "id"
            });
        }
    };

    request.onsuccess = event => {
        db = event.target.result;
        resolve(db);
    };

    request.onerror = () => reject(request.error);
});

}

function saveCharacterDB(character) {
return new Promise((resolve, reject) => {
const transaction = db.transaction("characters", "readwrite");

    transaction.objectStore("characters").put(character);

    transaction.oncomplete = resolve;
    transaction.onerror = () => reject(transaction.error);
});

}

function getAllCharacters() {
return new Promise((resolve, reject) => {
const transaction = db.transaction("characters", "readonly");

    const request = transaction.objectStore("characters").getAll();

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
});

}

function deleteCharacterDB(id) {
return new Promise((resolve, reject) => {
const transaction = db.transaction("characters", "readwrite");

    transaction.objectStore("characters").delete(id);

    transaction.oncomplete = resolve;
    transaction.onerror = () => reject(transaction.error);
});

}

// ==================================
// TAB NAVIGATION
// ==================================

function showPanel(panelId) {

document.querySelectorAll(".panel").forEach(panel => {
    panel.classList.remove("active");
});

document.querySelectorAll(".tab").forEach(tab => {
    tab.classList.remove("active");
});

const panel = $(panelId);

if (panel) panel.classList.add("active");

const activeTab = document.querySelector(
    `.tab[onclick="showPanel('${panelId}')"]`
);

if (activeTab) activeTab.classList.add("active");

}

// ==================================
// LANGUAGE
// ==================================

if ($("languageBtn")) {
$("languageBtn").addEventListener("click", () => {
alert("தமிழ் மற்றும் English வசதிகள்!");
});
}

// ==================================
// SCRIPT MANAGEMENT
// ==================================

function saveScript() {

const title = $("movieTitle").value.trim();
const story = $("story").value.trim();

if (!title || !story) {
    alert("படத்தின் பெயர் மற்றும் கதையை எழுதுங்கள்!");
    return;
}

localStorage.setItem("auraMovieTitle", title);
localStorage.setItem("auraMovieStory", story);

alert("Script Successfully Saved!");

}

// TXT SCRIPT UPLOAD

if ($("scriptFile")) {

$("scriptFile").addEventListener("change", function() {

    const file = this.files[0];

    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".txt")) {
        alert("தற்போது TXT Script Upload மட்டும் ஆதரிக்கப்படுகிறது.");
        this.value = "";
        return;
    }

    const reader = new FileReader();

    reader.onload = event => {
        $("story").value = event.target.result;
        alert("Script Uploaded Successfully!");
    };

    reader.readAsText(file);
});

}

// ==================================
// CHARACTER MANAGEMENT
// ==================================

let characters = [];

async function addCharacter() {

const name = $("characterName").value.trim();
const photo = $("characterPhoto").files[0];

if (!name) {
    alert("Character பெயர் கொடுக்கவும்!");
    return;
}

if (!photo) {
    alert("Character Photo Upload செய்யவும்!");
    return;
}

if (!photo.type.startsWith("image/")) {
    alert("தயவுசெய்து Image மட்டும் Upload செய்யுங்கள்!");
    return;
}

const reader = new FileReader();

reader.onload = async function(event) {

    const character = {
        id: Date.now() + Math.random(),
        name: name,
        photo: event.target.result
    };

    try {

        await saveCharacterDB(character);

        characters.push(character);

        displayCharacters();

        $("characterName").value = "";
        $("characterPhoto").value = "";

        alert("Character Successfully Added!");

    } catch(error) {

        console.error(error);

        alert("Character Save செய்ய முடியவில்லை!");

    }
};

reader.readAsDataURL(photo);

}

// DISPLAY CHARACTERS

function displayCharacters() {

const list = $("characterList");

if (!list) return;

list.innerHTML = "";

characters.forEach(character => {

    const card = document.createElement("div");

    card.className = "character-card";

    const name = document.createElement("h3");

    name.textContent = character.name;

    const image = document.createElement("img");

    image.src = character.photo;
    image.alt = character.name;

    const edit = document.createElement("button");

    edit.textContent = "Edit / பெயர் மாற்றம்";

    edit.onclick = async () => {

        const newName = prompt(
            "Enter new character name:",
            character.name
        );

        if (!newName || !newName.trim()) return;

        character.name = newName.trim();

        await saveCharacterDB(character);

        displayCharacters();
    };

    const remove = document.createElement("button");

    remove.textContent = "Delete / நீக்கு";

    remove.onclick = async () => {

        if (!confirm("இந்த Character-ஐ நீக்க வேண்டுமா?")) return;

        await deleteCharacterDB(character.id);

        characters = characters.filter(
            item => item.id !== character.id
        );

        displayCharacters();
    };

    card.append(name, image, edit, remove);

    list.appendChild(card);
});

updateSceneCharacterOptions();

}

// LOAD CHARACTERS

async function loadCharacters() {

try {

    characters = await getAllCharacters();

    displayCharacters();

} catch(error) {

    console.error(error);

    alert("Character Database Load செய்ய முடியவில்லை.");

}

}

// ==================================
// VOICE STUDIO
// ==================================

function speakDialogue() {

const text = $("dialogue").value.trim();

if (!text) {
    alert("Dialogue எழுதுங்கள்!");
    return;
}

if (!("speechSynthesis" in window)) {
    alert("Voice support இல்லை.");
    return;
}

speechSynthesis.cancel();

const speech = new SpeechSynthesisUtterance(text);

speech.lang = $("voiceLanguage").value;
speech.rate = 0.9;
speech.pitch = 1;

speechSynthesis.speak(speech);

}

// ==================================
// SCENE GENERATOR
// ==================================

function generateScenes() {

const story = $("story").value.trim();

if (!story) {
    alert("முதலில் Script எழுதுங்கள்!");
    showPanel("script");
    return;
}

const sentences = story
    .split(/[.!?।\n]+/)
    .map(item => item.trim())
    .filter(item => item.length > 0);

const sceneList = $("sceneList");

sceneList.innerHTML = "";

sentences.forEach((sentence, index) => {

    const scene = document.createElement("div");

    scene.className = "scene-card";

    const heading = document.createElement("h3");

    heading.textContent = "Scene " + (index + 1);

    const description = document.createElement("p");

    description.textContent = sentence;

    const label = document.createElement("label");

    label.textContent = "Select Characters / கதாபாத்திரங்கள்";

    const select = document.createElement("select");

    select.multiple = true;

    select.size = Math.min(
        Math.max(characters.length, 2),
        6
    );

    select.dataset.scene = index;

    characters.forEach(character => {

        const option = document.createElement("option");

        option.value = character.id;
        option.textContent = character.name;

        select.appendChild(option);
    });

    const selectedInfo = document.createElement("p");

    selectedInfo.textContent =
        "பல கதாபாத்திரங்களைத் தேர்வு செய்ய Ctrl பயன்படுத்தவும். Mobile-ல் தேர்வு செய்ய விரும்பும் பெயர்களைத் தட்டவும்.";

    scene.append(
        heading,
        description,
        label,
        select,
        selectedInfo
    );

    sceneList.appendChild(scene);
});

alert(sentences.length + " Scenes Created!");

}

// ==================================
// SCENE CHARACTER OPTIONS
// ==================================

function updateSceneCharacterOptions() {

document.querySelectorAll(
    "#sceneList select[data-scene]"
).forEach(select => {

    const selectedIds = Array.from(select.selectedOptions)
        .map(option => option.value);

    select.innerHTML = "";

    characters.forEach(character => {

        const option = document.createElement("option");

        option.value = character.id;
        option.textContent = character.name;

        option.selected = selectedIds.includes(
            String(character.id)
        );

        select.appendChild(option);
    });
});

}

// ==================================
// VIDEO EDITOR
// ==================================

if ($("editVideo")) {

$("editVideo").addEventListener("change", function() {

    const file = this.files[0];

    if (!file) return;

    const videoURL = URL.createObjectURL(file);

    $("editorPreview").src = videoURL;

    $("moviePreview").src = videoURL;
});

}

// ==================================
// EXPORT
// ==================================

function exportMovie() {

const video = $("moviePreview");

if (!video.src) {

    alert("முதலில் Video Upload செய்யுங்கள்!");

    return;
}

const link = document.createElement("a");

link.href = video.src;

link.download = "AURA-2K19-Movie.mp4";

link.click();

}

// ==================================
// INITIALIZATION
// ==================================

document.addEventListener("DOMContentLoaded", async () => {

$("movieTitle").value =
    localStorage.getItem("auraMovieTitle") || "";

$("story").value =
    localStorage.getItem("auraMovieStory") || "";

try {

    await openDatabase();

    await loadCharacters();

} catch(error) {

    console.error(error);

    alert("Database initialization failed!");

}

});
