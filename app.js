const $ = id => document.getElementById(id);

// TAB NAVIGATION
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

// LANGUAGE BUTTON
$("languageBtn").addEventListener("click", () => {
alert("தமிழ் மற்றும் English வசதிகள் விரைவில் மேம்படுத்தப்படும்!");
});

// SAVE SCRIPT
function saveScript() {
const title = $("movieTitle").value.trim();
const story = $("story").value.trim();

if (!title || !story) {
    alert("Please enter movie title and story!");
    return;
}

localStorage.setItem("auraMovieTitle", title);
localStorage.setItem("auraMovieStory", story);

alert("Script Saved Successfully!");

}

// CHARACTER MANAGEMENT
let characters = [];

function addCharacter() {
const name = $("characterName").value.trim();
const photo = $("characterPhoto").files[0];

if (!name || !photo) {
    alert("Enter character name and upload photo!");
    return;
}

const reader = new FileReader();

reader.onload = function(event) {
    const character = {
        id: Date.now(),
        name: name,
        photo: event.target.result
    };

    characters.push(character);

    displayCharacters();

    $("characterName").value = "";
    $("characterPhoto").value = "";

    saveCharacters();

    alert("Character Added Successfully!");
};

reader.readAsDataURL(photo);

}

function displayCharacters() {
const list = $("characterList");

list.innerHTML = "";

characters.forEach(character => {
    const card = document.createElement("div");

    card.className = "character-card";

    const name = document.createElement("h3");
    name.textContent = character.name;

    const image = document.createElement("img");
    image.src = character.photo;
    image.alt = character.name;

    const remove = document.createElement("button");
    remove.textContent = "Remove";

    remove.onclick = () => {
        characters = characters.filter(
            item => item.id !== character.id
        );

        saveCharacters();
        displayCharacters();
    };

    card.append(name, image, remove);
    list.appendChild(card);
});

}

function saveCharacters() {
try {
localStorage.setItem(
"auraCharacters",
JSON.stringify(characters)
);
} catch(error) {
alert("Storage full. Try a smaller photo.");
}
}

function loadCharacters() {
try {
characters = JSON.parse(
localStorage.getItem("auraCharacters") || "[]"
);
} catch(error) {
characters = [];
}

displayCharacters();

}

// TAMIL VOICE
function speakDialogue() {
const text = $("dialogue").value.trim();

if (!text) {
    alert("Please enter dialogue!");
    return;
}

if (!("speechSynthesis" in window)) {
    alert("Voice is not supported in this browser.");
    return;
}

speechSynthesis.cancel();

const speech = new SpeechSynthesisUtterance(text);

speech.lang = $("voiceLanguage").value;
speech.rate = 0.9;
speech.pitch = 1;

speechSynthesis.speak(speech);

}

// SCENE GENERATOR
function generateScenes() {
const story = $("story").value.trim();

if (!story) {
    alert("Please write or save your story first!");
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

    scene.append(heading, description);

    sceneList.appendChild(scene);
});

alert(sentences.length + " Scenes Created!");

}

// VIDEO EDITOR PREVIEW
$("editVideo").addEventListener("change", function() {
const file = this.files[0];

if (!file) return;

$("editorPreview").src = URL.createObjectURL(file);
$("moviePreview").src = $("editorPreview").src;

});

// EXPORT
function exportMovie() {
const video = $("moviePreview");

if (!video.src) {
    alert("Please upload or generate a video first!");
    return;
}

const link = document.createElement("a");

link.href = video.src;
link.download = "AURA-2K19-Movie.mp4";

link.click();

}

// LOAD SAVED DATA
document.addEventListener("DOMContentLoaded", () => {
$("movieTitle").value =
localStorage.getItem("auraMovieTitle") || "";

$("story").value =
    localStorage.getItem("auraMovieStory") || "";

loadCharacters();

});
