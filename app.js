"use strict";

// ==========================================
// AURA-2K19 FILM STUDIO
// COMPLETE APP.JS
// ==========================================

const $ = id => document.getElementById(id);

let db = null;

let characters = [];
let sceneSentences = [];
let sceneAssignments = {};
let sceneImages = {};

let uploadedVideoURL = null;

// ==========================================
// DATABASE
// ==========================================

const DB_NAME = "AURA_FILM_STUDIO";
const DB_VERSION = 1;
const STORE_NAME = "characters";

function openDatabase() {

    return new Promise((resolve, reject) => {

        const request = indexedDB.open(
            DB_NAME,
            DB_VERSION
        );

        request.onupgradeneeded = function(event) {

            const database = event.target.result;

            if (!database.objectStoreNames.contains(STORE_NAME)) {

                database.createObjectStore(
                    STORE_NAME,
                    { keyPath: "id" }
                );

            }

        };

        request.onsuccess = function(event) {

            db = event.target.result;

            resolve(db);

        };

        request.onerror = function() {

            reject(request.error);

        };

    });

}

// ==========================================
// DATABASE SAVE
// ==========================================

function saveCharacterToDB(character) {

    return new Promise((resolve, reject) => {

        const transaction = db.transaction(
            STORE_NAME,
            "readwrite"
        );

        const store = transaction.objectStore(STORE_NAME);

        store.put(character);

        transaction.oncomplete = () => resolve(true);

        transaction.onerror = () => reject(transaction.error);

    });

}

// ==========================================
// DATABASE DELETE
// ==========================================

function deleteCharacterFromDB(id) {

    return new Promise((resolve, reject) => {

        const transaction = db.transaction(
            STORE_NAME,
            "readwrite"
        );

        transaction.objectStore(STORE_NAME).delete(id);

        transaction.oncomplete = () => resolve(true);

        transaction.onerror = () => reject(transaction.error);

    });

}

// ==========================================
// LOAD CHARACTERS
// ==========================================

function loadCharacters() {

    return new Promise((resolve, reject) => {

        const transaction = db.transaction(
            STORE_NAME,
            "readonly"
        );

        const request = transaction
            .objectStore(STORE_NAME)
            .getAll();

        request.onsuccess = function() {

            characters = request.result || [];

            displayCharacters();

            resolve(characters);

        };

        request.onerror = function() {

            reject(request.error);

        };

    });

}

// ==========================================
// TAB NAVIGATION
// ==========================================

function showPanel(panelId) {

    document.querySelectorAll(".panel").forEach(panel => {

        panel.classList.remove("active");

    });

    document.querySelectorAll(".tab").forEach(tab => {

        tab.classList.remove("active");

    });

    const panel = $(panelId);

    if (panel) {

        panel.classList.add("active");

    }

    const activeTab = document.querySelector(
        `.tab[onclick="showPanel('${panelId}')"]`
    );

    if (activeTab) {

        activeTab.classList.add("active");

    }

}

// ==========================================
// ADD CHARACTER
// ==========================================

async function addCharacter() {

    const nameInput = $("characterName");
    const photoInput = $("characterPhoto");

    const name = nameInput.value.trim();

    if (!name) {

        alert("Please enter character name.");

        return;

    }

    if (!photoInput.files.length) {

        alert("Please upload character photo.");

        return;

    }

    const file = photoInput.files[0];

    if (!file.type.startsWith("image/")) {

        alert("Please select a valid image.");

        return;

    }

    const reader = new FileReader();

    reader.onload = async function(event) {

        const character = {

            id: Date.now() + Math.random(),

            name: name,

            photo: event.target.result,

            cartoonPhoto: null,

            createdAt: new Date().toISOString()

        };

        try {

            await saveCharacterToDB(character);

            characters.push(character);

            displayCharacters();

            nameInput.value = "";

            photoInput.value = "";

            alert("Character saved successfully!");

        } catch(error) {

            console.error(error);

            alert("Character save failed.");

        }

    };

    reader.readAsDataURL(file);

}

// ==========================================
// DISPLAY CHARACTERS
// ==========================================

function displayCharacters() {

    const list = $("characterList");

    if (!list) return;

    list.innerHTML = "";

    if (!characters.length) {

        list.innerHTML = `
            <p class="empty-message">
                No characters added yet.
            </p>
        `;

        return;

    }

    characters.forEach(character => {

        const card = document.createElement("div");

        card.className = "character-card";

        const originalImage = document.createElement("img");

        originalImage.src = character.photo;

        originalImage.alt = character.name + " Original";

        originalImage.style.width = "100%";
        originalImage.style.maxWidth = "160px";
        originalImage.style.borderRadius = "12px";

        const title = document.createElement("h3");

        title.textContent = character.name;

        const originalLabel = document.createElement("p");

        originalLabel.textContent = "Original Photo";

        const cartoonLabel = document.createElement("p");

        cartoonLabel.textContent = "Realistic 3D Cartoon";

        const cartoonImage = document.createElement("img");

        cartoonImage.style.width = "100%";
        cartoonImage.style.maxWidth = "160px";
        cartoonImage.style.borderRadius = "12px";

        cartoonImage.alt = character.name + " Cartoon";

        if (character.cartoonPhoto) {

            cartoonImage.src = character.cartoonPhoto;

        }

        const cartoonStatus = document.createElement("p");

        cartoonStatus.textContent = character.cartoonPhoto
            ? "Cartoon Photo Saved ✓"
            : "Cartoon Photo Not Added";

        const uploadLabel = document.createElement("label");

        uploadLabel.textContent = "Upload Cartoon Photo";

        uploadLabel.style.display = "block";

        const cartoonInput = document.createElement("input");

        cartoonInput.type = "file";

        cartoonInput.accept = "image/*";

        cartoonInput.style.display = "block";

        cartoonInput.addEventListener("change", function(event) {

            uploadCartoonPhoto(
                character.id,
                event.target.files[0]
            );

        });

        const editButton = document.createElement("button");

        editButton.textContent = "Edit Name";

        editButton.addEventListener("click", function() {

            editCharacter(character.id);

        });

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function() {

            deleteCharacter(character.id);

        });

        card.appendChild(title);

        card.appendChild(originalLabel);

        card.appendChild(originalImage);

        card.appendChild(cartoonLabel);

        if (character.cartoonPhoto) {

            card.appendChild(cartoonImage);

        }

        card.appendChild(cartoonStatus);

        card.appendChild(uploadLabel);

        card.appendChild(cartoonInput);

        card.appendChild(editButton);

        card.appendChild(deleteButton);

        card.style.padding = "15px";
        card.style.margin = "15px 0";
        card.style.background = "#17172a";
        card.style.borderRadius = "15px";

        list.appendChild(card);

    });

}

// ==========================================
// UPLOAD CARTOON PHOTO
// ==========================================

async function uploadCartoonPhoto(id, file) {

    if (!file) return;

    if (!file.type.startsWith("image/")) {

        alert("Please select a valid cartoon image.");

        return;

    }

    const character = characters.find(item => item.id === id);

    if (!character) return;

    const reader = new FileReader();

    reader.onload = async function(event) {

        character.cartoonPhoto = event.target.result;

        try {

            await saveCharacterToDB(character);

            displayCharacters();

            alert(
                character.name +
                " Cartoon Photo Saved Successfully!"
            );

        } catch(error) {

            console.error(error);

            alert("Cartoon photo save failed.");

        }

    };

    reader.readAsDataURL(file);

}

// ==========================================
// EDIT CHARACTER
// ==========================================

async function editCharacter(id) {

    const character = characters.find(item => item.id === id);

    if (!character) return;

    const newName = prompt(
        "Enter new character name:",
        character.name
    );

    if (!newName || !newName.trim()) return;

    character.name = newName.trim();

    try {

        await saveCharacterToDB(character);

        displayCharacters();

    } catch(error) {

        console.error(error);

        alert("Name update failed.");

    }

}

// ==========================================
// DELETE CHARACTER
// ==========================================

async function deleteCharacter(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this character?"
    );

    if (!confirmDelete) return;

    try {

        await deleteCharacterFromDB(id);

        characters = characters.filter(
            character => character.id !== id
        );

        displayCharacters();

        alert("Character deleted.");

    } catch(error) {

        console.error(error);

        alert("Delete failed.");

    }

}

// ==========================================
// SCRIPT SAVE
// ==========================================

function saveScript() {

    const title = $("movieTitle").value.trim();

    const story = $("story").value.trim();

    if (!story) {

        alert("Please write your movie story.");

        return;

    }

    localStorage.setItem("aura_movie_title", title);

    localStorage.setItem("aura_movie_story", story);

    alert("Movie script saved successfully!");

}

// ==========================================
// SCRIPT LOAD
// ==========================================

function loadScript() {

    const title = localStorage.getItem("aura_movie_title");

    const story = localStorage.getItem("aura_movie_story");

    if ($("movieTitle")) {

        $("movieTitle").value = title || "";

    }

    if ($("story")) {

        $("story").value = story || "";

    }

}

// ==========================================
// SCRIPT FILE UPLOAD
// ==========================================

function setupScriptUpload() {

    const input = $("scriptFile");

    if (!input) return;

    input.addEventListener("change", function(event) {

        const file = event.target.files[0];

        if (!file) return;

        if (!file.name.toLowerCase().endsWith(".txt")) {

            alert(
                "இந்த வசதியில் தற்போது .txt Script மட்டும் படிக்க முடியும்."
            );

            return;

        }

        const reader = new FileReader();

        reader.onload = function(e) {

            $("story").value = e.target.result;

            alert("Script loaded successfully!");

        };

        reader.readAsText(file);

    });

}

// ==========================================
// GENERATE SCENES
// ==========================================

function generateScenes() {

    const story = $("story").value.trim();

    if (!story) {

        alert("Please enter your movie story first.");

        return;

    }

    sceneSentences = story
        .split(/[.!?।\n]+/)
        .map(sentence => sentence.trim())
        .filter(sentence => sentence.length > 0);

    if (!sceneSentences.length) {

        alert("No scenes found.");

        return;

    }

    sceneAssignments = {};

    sceneImages = {};

    displayScenes();

    localStorage.setItem(
        "aura_scenes",
        JSON.stringify(sceneSentences)
    );

    alert(
        sceneSentences.length +
        " scenes generated successfully!"
    );

}

// ==========================================
// DISPLAY SCENES
// ==========================================

function displayScenes() {

    const list = $("sceneList");

    if (!list) return;

    list.innerHTML = "";

    sceneSentences.forEach((sentence, index) => {

        const scene = document.createElement("div");

        scene.className = "scene-card";

        scene.style.padding = "15px";
        scene.style.margin = "15px 0";
        scene.style.background = "#17172a";
        scene.style.borderRadius = "12px";

        const heading = document.createElement("h3");

        heading.textContent = "Scene " + (index + 1);

        const description = document.createElement("p");

        description.textContent = sentence;

        const characterSelect = document.createElement("select");

        characterSelect.multiple = true;

        characterSelect.style.width = "100%";
        characterSelect.style.minHeight = "90px";

        characters.forEach(character => {

            const option = document.createElement("option");

            option.value = character.id;

            option.textContent = character.name;

            characterSelect.appendChild(option);

        });

        if (sceneAssignments[index]) {

            sceneAssignments[index].forEach(id => {

                const option = [...characterSelect.options].find(
                    item => item.value === String(id)
                );

                if (option) option.selected = true;

            });

        }

        characterSelect.addEventListener("change", function() {

            sceneAssignments[index] = [...this.selectedOptions]
                .map(option => Number(option.value));

            displaySceneCharacters(index, characterPreview);

        });

        const characterPreview = document.createElement("div");

        characterPreview.className = "scene-character-preview";

        displaySceneCharacters(index, characterPreview);

        const generateButton = document.createElement("button");

        generateButton.textContent = "Generate Scene Image";

        generateButton.addEventListener("click", function() {

            generateSceneImage(index);

        });

        const imageContainer = document.createElement("div");

        imageContainer.id = "scene-image-" + index;

        if (sceneImages[index]) {

            const img = document.createElement("img");

            img.src = sceneImages[index];

            img.style.width = "100%";
            img.style.borderRadius = "12px";

            imageContainer.appendChild(img);

        }

        scene.appendChild(heading);

        scene.appendChild(description);

        const label = document.createElement("p");

        label.textContent = "Select Characters:";

        scene.appendChild(label);

        scene.appendChild(characterSelect);

        scene.appendChild(characterPreview);

        scene.appendChild(generateButton);

        scene.appendChild(imageContainer);

        list.appendChild(scene);

    });

}

// ==========================================
// SCENE CHARACTER PREVIEW
// ==========================================

function displaySceneCharacters(index, container) {

    container.innerHTML = "";

    const assignedIds = sceneAssignments[index] || [];

    assignedIds.forEach(id => {

        const character = characters.find(
            item => item.id === id
        );

        if (!character) return;

        const image = document.createElement("img");

        // Cartoon photo first, original photo next.
        image.src = character.cartoonPhoto || character.photo;

        image.alt = character.name;

        image.style.width = "100px";
        image.style.height = "120px";
        image.style.objectFit = "cover";
        image.style.borderRadius = "10px";
        image.style.margin = "5px";

        const label = document.createElement("p");

        label.textContent = character.name;

        container.appendChild(image);

        container.appendChild(label);

    });

}

// ==========================================
// GENERATE SCENE IMAGE
// ==========================================

async function generateSceneImage(index) {

    const sentence = sceneSentences[index];

    if (!sentence) return;

    const assignedIds = sceneAssignments[index] || [];

    const selectedCharacters = assignedIds
        .map(id => characters.find(character => character.id === id))
        .filter(Boolean);

    const names = selectedCharacters
        .map(character => character.name)
        .join(", ");

    const title = $("movieTitle").value.trim() || "AURA Movie";

    const prompt = `
    Cinematic movie scene,
    ${sentence},
    Characters: ${names},
    realistic cinematic lighting,
    detailed environment,
    professional movie composition,
    high quality film still,
    ${selectedCharacters.map(character =>
        character.name
    ).join(", ")}
    `;

    const imageURL =
        "https://image.pollinations.ai/prompt/" +
        encodeURIComponent(prompt) +
        "?width=1024&height=576&nologo=true";

    const container = $("scene-image-" + index);

    if (!container) return;

    container.innerHTML = "<p>Generating scene image...</p>";

    const image = document.createElement("img");

    image.src = imageURL;

    image.style.width = "100%";
    image.style.borderRadius = "12px";

    image.onload = function() {

        sceneImages[index] = imageURL;

        container.innerHTML = "";

        container.appendChild(image);

    };

    image.onerror = function() {

        container.innerHTML =
            "<p>Image generation failed. Please try again later.</p>";

    };

}

// ==========================================
// VOICE STUDIO
// ==========================================

function speakDialogue() {

    const dialogue = $("dialogue").value.trim();

    const language = $("voiceLanguage").value;

    if (!dialogue) {

        alert("Please enter dialogue.");

        return;

    }

    if (!("speechSynthesis" in window)) {

        alert("Voice is not supported in this browser.");

        return;

    }

    speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(dialogue);

    speech.lang = language;

    speech.rate = 0.9;

    speech.pitch = 1;

    speechSynthesis.speak(speech);

}

// ==========================================
// VIDEO EDITOR
// ==========================================

function setupVideoEditor() {

    const input = $("editVideo");

    const preview = $("editorPreview");

    if (!input || !preview) return;

    input.addEventListener("change", function(event) {

        const file = event.target.files[0];

        if (!file) return;

        if (uploadedVideoURL) {

            URL.revokeObjectURL(uploadedVideoURL);

        }

        uploadedVideoURL = URL.createObjectURL(file);

        preview.src = uploadedVideoURL;

        const moviePreview = $("moviePreview");

        if (moviePreview) {

            moviePreview.src = uploadedVideoURL;

        }

    });

}

// ==========================================
// VIDEO EDIT
// ==========================================

function editVideo() {

    showPanel("editor");

}

// ==========================================
// EXPORT MOVIE
// ==========================================

function exportMovie() {

    const video = $("editVideo");

    if (!video || !video.files.length) {

        alert("Please upload a video in Video Editor first.");

        showPanel("editor");

        return;

    }

    const file = video.files[0];

    const url = URL.createObjectURL(file);

    const link = document.createElement("a");

    link.href = url;

    link.download = "AURA-2K19-MOVIE-" + file.name;

    document.body.appendChild(link);

    link.click();

    link.remove();

    setTimeout(() => {

        URL.revokeObjectURL(url);

    }, 3000);

}

// ==========================================
// LANGUAGE BUTTON
// ==========================================

function setupLanguageButton() {

    const button = $("languageBtn");

    if (!button) return;

    button.addEventListener("click", function() {

        alert(
            "Tamil / English language switching will be added in the next update."
        );

    });

}

// ==========================================
// RESTORE SCENES
// ==========================================

function restoreScenes() {

    const savedScenes = localStorage.getItem("aura_scenes");

    if (!savedScenes) return;

    try {

        sceneSentences = JSON.parse(savedScenes) || [];

        displayScenes();

    } catch(error) {

        console.error("Scene restore error:", error);

    }

}

// ==========================================
// INITIALIZE APP
// ==========================================

async function initializeApp() {

    try {

        await openDatabase();

        await loadCharacters();

        loadScript();

        setupScriptUpload();

        setupVideoEditor();

        setupLanguageButton();

        restoreScenes();

        console.log("AURA-2K19 FILM STUDIO READY");

    } catch(error) {

        console.error("App initialization error:", error);

        alert("Database loading failed. Please refresh the page.");

    }

}

// ==========================================
// GLOBAL FUNCTIONS
// ==========================================

window.showPanel = showPanel;

window.saveScript = saveScript;

window.addCharacter = addCharacter;

window.generateScenes = generateScenes;

window.speakDialogue = speakDialogue;

window.editVideo = editVideo;

window.exportMovie = exportMovie;

// ==========================================
// START APP
// ==========================================

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initializeApp
    );

} else {

    initializeApp();

}
// ==========================================
// AURA AI MOVIE STORY GENERATOR
// ==========================================

function setupMovieStoryGenerator() {

    const panel = document.getElementById("script");

    if (!panel || document.getElementById("aura-story-generator")) return;

    const section = document.createElement("div");

    section.id = "aura-story-generator";

    section.style.cssText =
        "padding:20px;margin:20px 0;background:#17172a;color:white;border-radius:15px;";

    section.innerHTML = `
        <h2>🎬 AURA AI MOVIE STORY GENERATOR</h2>

        <p>Choose Movie Genre:</p>

        <select id="auraGenre" style="width:100%;padding:12px;">
            <option>Action</option>
            <option>Love</option>
            <option>Comedy</option>
            <option>Horror</option>
            <option>Thriller</option>
            <option>Fantasy</option>
            <option>Science Fiction</option>
            <option>Family Drama</option>
        </select>

        <p>Enter Your Movie Idea:</p>

        <textarea id="auraIdea"
        placeholder="உங்கள் திரைப்படக் கதையின் சிறிய ஐடியாவை எழுதுங்கள்..."
        rows="5" style="width:100%;padding:12px;"></textarea>

        <button id="auraGenerateStory"
        style="padding:14px;background:#7c3aed;color:white;border:0;border-radius:8px;width:100%;">
        ✨ GENERATE FULL MOVIE STORY
        </button>

        <p id="auraStoryStatus"></p>
    `;

    panel.insertBefore(section, panel.firstChild);

    document.getElementById("auraGenerateStory")
    .addEventListener("click", generateAuraMovieStory);
}

async function generateAuraMovieStory() {

    const genre = document.getElementById("auraGenre").value;
    const idea = document.getElementById("auraIdea").value.trim();
    const status = document.getElementById("auraStoryStatus");
    const button = document.getElementById("auraGenerateStory");

    if (!idea) {
        alert("முதலில் உங்கள் கதை ஐடியாவை எழுதுங்கள்.");
        return;
    }

    button.disabled = true;
    status.textContent = "🎬 AURA AI உங்கள் திரைப்படக் கதையை எழுதுகிறது...";

    try {

        const response = await fetch(
            "https://aura2k19-ai.aura2k19-3.workers.dev",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    message: `
நீங்கள் ஒரு சிறந்த இந்திய திரைப்படக் கதை எழுத்தாளர்.

ஒரு முழுமையான, புதுமையான, கற்பனையான ${genre} திரைப்படக் கதையை இயல்பான தமிழில் எழுதுங்கள்.

கதை யோசனை:
${idea}

முக்கிய விதிமுறைகள்:

1. கதையில் வரும் அனைத்து கதாபாத்திரங்களுக்கும் புதுமையான கற்பனைப் பெயர்களை உருவாக்குங்கள்.
2. கதாநாயகன், கதாநாயகி, வில்லன் மற்றும் மற்ற கதாபாத்திரங்களின் பெயர்களை ஒருமுறை தீர்மானித்த பிறகு மாற்றக்கூடாது.
3. கதை ஒரே உலகத்தில், ஒரே காலகட்டத்தில் தொடர வேண்டும்.
4. முந்தைய பகுதியில் நடந்த சம்பவங்களை மறக்காமல் தொடர்ந்து எழுதுங்கள்.
5. தேவையில்லாத புதிய கதாபாத்திரங்களையும் சம்பவங்களையும் சேர்க்காதீர்கள்.
6. இயல்பான, தெளிவான, அழகான தமிழ் மொழியில் எழுதுங்கள்.
7. ஒரே சம்பவத்தை மீண்டும் மீண்டும் எழுதாதீர்கள்.
8. கதையில் உணர்ச்சி, காதல், ஆக்ஷன், சஸ்பென்ஸ் மற்றும் எதிர்பாராத திருப்பங்கள் இருக்கட்டும்.
9. திரைப்படக் கதை வடிவில் காட்சிகளை விவரியுங்கள்.
10. முழுமையற்ற வாக்கியங்களுடன் கதையை நிறுத்தாதீர்கள்.

${parts[i]}

முந்தைய PART-களின் கதை:
${fullStory || "இது முதல் PART. புதிய கதையைத் தொடங்குங்கள்."}

முந்தைய PART-ன் சுருக்கம்:
${previousPartSummary || "முதல் பகுதி."}

CHARACTER CONTINUITY RULES:
- கதாபாத்திரங்களின் பெயர், வயது, தோற்றம் மாறக்கூடாது.
- கதாபாத்திரங்களின் உறவுகள் மற்றும் குணாதிசயங்கள் மாறக்கூடாது.
- இறந்த கதாபாத்திரங்கள் மீண்டும் உயிருடன் தோன்றக்கூடாது.
- ஒவ்வொரு PART-ம் முந்தைய PART முடிந்த இடத்திலிருந்து தொடர வேண்டும்.
- ஏற்கெனவே நடந்த சம்பவங்களை மீண்டும் எழுதக்கூடாது.
- TIME மற்றும் LOCATION தொடர்புகள் சரியாக இருக்க வேண்டும்.
- கதையில் எந்த முரண்பாடும் இருக்கக்கூடாது.

SCREENPLAY RULES:
- ஒவ்வொரு PART-லும் 5 முதல் 7 SCENES எழுதுங்கள்.
- ஒவ்வொரு காட்சிக்கும் முழுமையான விவரங்கள் கொடுங்கள்.
- இயல்பான, தெளிவான தமிழில் வசனங்கள் எழுதுங்கள்.
- காட்சிகளுக்கு ஏற்ற Action, Emotion, Suspense சேர்க்கவும்.
- CAMERA ANGLE, BGM, SOUND EFFECTS குறிப்பிடவும்.
- PART முடிவில் அடுத்த PART-க்கு வலுவான தொடர்ச்சி இருக்க வேண்டும்.

CHARACTER REFERENCE:
${storyBible}

இந்த PART-க்கான கதையை மட்டும் எழுதுங்கள்.
முந்தைய PART-களை மீண்டும் எழுதாதீர்கள்.
விளக்கம், குறிப்புகள், JSON அல்லது சிந்தனை முறையை எழுதாதீர்கள்.
கதையை முழுமையாக எழுதுங்கள்.
விளக்கம், குறிப்புகள், JSON அல்லது உங்கள் சிந்தனை முறையை எழுதாதீர்கள்.
`
                })
            }
        );

        const data = await response.json();

if (!response.ok) {
    throw new Error(data.error || "AI server error: " + response.status);
}

        

        let answer = data.response || data.result || data;

        if (typeof answer === "string") {
            try {
                answer = JSON.parse(answer);
            } catch (e) {}
        }

        if (answer.choices) {
            answer = answer.choices[0].message.content;
        } else if (answer.response) {
            answer = answer.response;
        }

        if (typeof answer !== "string") {
            throw new Error("AI response format error");
        }

        document.getElementById("movieTitle").value =
            genre + " Movie";

        document.getElementById("story").value = answer;

        localStorage.setItem("aura_movie_title", genre + " Movie");
        localStorage.setItem("aura_movie_story", answer);

        status.textContent = "✅ உங்கள் திரைப்படக் கதை உருவாக்கப்பட்டு Script Studio-வில் சேமிக்கப்பட்டது!";

    } catch (error) {

        console.error(error);
        status.textContent = "❌ பிழை: " + (error.message || error);

    }

    button.disabled = false;
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", setupMovieStoryGenerator);
} else {
    setupMovieStoryGenerator();
}
// AURA AI - FOUR PART MOVIE STORY GENERATOR

async function generateAuraMovieStory() {

    const genre = document.getElementById("auraGenre").value;
    const idea = document.getElementById("auraIdea").value.trim();
    const status = document.getElementById("auraStoryStatus");
    const button = document.getElementById("auraGenerateStory");

    if (!idea) {
        alert("முதலில் உங்கள் கதை ஐடியாவை எழுதுங்கள்.");
        return;
    }

    button.disabled = true;

    const parts = [
    `PART 1 — WORLD & CHARACTER INTRODUCTION

திரைப்படத்தின் உலகம், காலம், இடம் மற்றும் முக்கிய பின்னணியை சுவாரஸ்யமாக அறிமுகப்படுத்துங்கள்.

முக்கிய கதாபாத்திரங்கள்:
- கதாநாயகன்
- கதாநாயகி
- வில்லன்
- துணைக் கதாபாத்திரங்கள்

ஒவ்வொரு கதாபாத்திரத்திற்கும் பெயர், வயது, தோற்றம், குணாதிசயம், நோக்கம் மற்றும் உறவுகளை அறிமுகப்படுத்துங்கள்.

மொத்தம் 5 முதல் 7 முழுமையான SCENES எழுதுங்கள்.

முதல் காட்சியிலேயே பார்வையாளர்களின் ஆர்வத்தைத் தூண்டும் Opening உருவாக்குங்கள்.
கதாநாயகனின் வாழ்க்கை, நோக்கம் மற்றும் முக்கிய பிரச்சினையை அறிமுகப்படுத்துங்கள்.
வில்லனின் நோக்கத்தையும் அவனுடைய ஆபத்தையும் காட்டுங்கள்.
PART முடிவில் பெரிய பிரச்சினை அல்லது எதிர்பாராத திருப்பம் உருவாக்குங்கள்.

ஒவ்வொரு காட்சிக்கும்:
SCENE NUMBER:
LOCATION:
TIME:
VISUAL DESCRIPTION:
CAMERA ANGLE:
ACTION:
CHARACTER DIALOGUES:
BGM:
SOUND EFFECTS:
TRANSITION:

`,

    `PART 2 — STORY DEVELOPMENT & CONFLICT

PART 1-ல் நடந்த சம்பவத்தின் தொடர்ச்சியாக கதையை எழுதுங்கள்.

மொத்தம் 5 முதல் 7 முழுமையான SCENES எழுதுங்கள்.

புதிய பிரச்சினைகள் மற்றும் சவால்களை உருவாக்குங்கள்.
கதாபாத்திரங்களின் உறவுகளை ஆழப்படுத்துங்கள்.
காதல், நட்பு, குடும்ப உணர்வு, துரோகம் போன்றவை கதைக்குப் பொருத்தமாக இருந்தால் சேர்க்கவும்.
வில்லனின் திட்டங்களை மேலும் தீவிரப்படுத்துங்கள்.
கதாநாயகன் எதிர்பாராத சிக்கல்களில் சிக்க வேண்டும்.
ஒவ்வொரு காட்சியும் அடுத்த காட்சிக்கான காரணத்தைக் கொண்டிருக்க வேண்டும்.
புதிய கதாபாத்திரங்களை அறிமுகப்படுத்தினால் அவற்றின் நோக்கத்தையும் விளக்குங்கள்.

PART முடிவில் மிகப்பெரிய ஆபத்து அல்லது அதிர்ச்சியான திருப்பத்தை உருவாக்குங்கள்.

ஒவ்வொரு காட்சிக்கும்:
SCENE NUMBER:
LOCATION:
TIME:
VISUAL DESCRIPTION:
CAMERA ANGLE:
ACTION:
CHARACTER DIALOGUES:
BGM:
SOUND EFFECTS:
TRANSITION:

`,

    `PART 3 — BIG REVELATION & INTERVAL BLOCK

முந்தைய இரண்டு பகுதிகளின் சம்பவங்களைத் தொடர்ந்து கதையை எழுதுங்கள்.

மொத்தம் 5 முதல் 7 முழுமையான SCENES எழுதுங்கள்.

இதுவரை மறைக்கப்பட்ட மிகப்பெரிய ரகசியத்தை படிப்படியாக வெளிப்படுத்துங்கள்.
பார்வையாளர்கள் எதிர்பார்க்காத அதிர்ச்சியான உண்மையை வெளிப்படுத்துங்கள்.
கதாநாயகனின் வாழ்க்கையை மாற்றும் சம்பவத்தை உருவாக்குங்கள்.
வில்லனின் உண்மையான நோக்கம் அல்லது பின்னணியை வெளிப்படுத்துங்கள்.
உணர்ச்சிகரமான மோதல்களையும் வலுவான வசனங்களையும் உருவாக்குங்கள்.

PART முடிவில் பிரம்மாண்டமான INTERVAL BLOCK கட்டாயம் இடம்பெற வேண்டும்.

INTERVAL BLOCK:
VISUAL DESCRIPTION:
CAMERA ANGLE:
ACTION:
BGM:
SOUND EFFECTS:
INTERVAL TITLE:

பார்வையாளர்கள் அடுத்த பகுதியைப் பார்க்க ஆவலாக இருக்கும் வகையில் Interval Twist அமைக்கவும்.

`,

    `PART 4 — CLIMAX & COMPLETE ENDING

PART 3-ன் Interval சம்பவத்திலிருந்து கதையைத் தொடருங்கள்.

மொத்தம் 5 முதல் 7 முழுமையான SCENES எழுதுங்கள்.

கதாநாயகன் தனது மிகப்பெரிய சவாலை எதிர்கொள்ள வேண்டும்.
வில்லனின் திட்டங்களுக்கு இறுதித் தீர்வு கொடுக்க வேண்டும்.
கதாநாயகனுக்கும் வில்லனுக்கும் இடையே வலுவான இறுதிப் போராட்டம் உருவாக்குங்கள்.
Action, Emotion, Suspense மற்றும் Drama ஆகியவை கதைக்குப் பொருத்தமாக இருக்க வேண்டும்.
முக்கிய கதாபாத்திரங்களின் கதைகளுக்கும் சரியான முடிவு கொடுக்க வேண்டும்.
முன்பு அறிமுகப்படுத்திய ரகசியங்கள் மற்றும் பிரச்சினைகளுக்கு விளக்கம் கொடுக்க வேண்டும்.

இறுதியில்:
- உணர்ச்சிகரமான Climax.
- வலுவான இறுதிக்காட்சி.
- கதையின் முழுமையான தீர்வு.
- THE END.

ஒவ்வொரு காட்சிக்கும்:
SCENE NUMBER:
LOCATION:
TIME:
VISUAL DESCRIPTION:
CAMERA ANGLE:
ACTION:
CHARACTER DIALOGUES:
BGM:
SOUND EFFECTS:
TRANSITION:

கதையை பாதியில் நிறுத்தாமல் முழுமையாக முடிக்கவும்.`
];

    let fullStory = "";
let storyBible = "";
let previousPartSummary = "";

    try {

        for (let i = 0; i < parts.length; i++) {

            status.textContent =
                "🎬 AURA AI கதை எழுதுகிறது... பகுதி " + (i + 1) + " / 4";

            const response = await fetch(
                "https://aura2k19-ai.aura2k19-3.workers.dev",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        message: `
You are an award-winning Indian film director, screenwriter and dialogue writer.

LANGUAGE RULES:
- Write the complete story and all character dialogues in natural, grammatically correct Tamil.
- Use English only for technical filmmaking terms such as SCENE, LOCATION, CAMERA ANGLE, SHOT TYPE, BGM, SOUND EFFECTS and TRANSITION.
- Use clear, natural and grammatically correct modern Tamil.
- Every Tamil sentence must have a clear meaning.
- Use correct Tamil grammar, spelling and sentence structure.
- Write dialogues like real people speaking in Tamil cinema.
- Avoid machine-translated Tamil and unnatural expressions.
- Never insert random words from unrelated languages.
- Do not invent meaningless character names or locations.
- Keep historical and fictional details logically consistent.
- If an English technical term is necessary, use the correct English term.
- Before completing each scene, check that every sentence is meaningful.
- Rewrite any confusing or grammatically incorrect sentence before responding.
- Never mix unrelated words or random languages.
- Every dialogue must sound natural when spoken by a real actor.

SCREENPLAY RULES:
- Write in professional Indian cinema screenplay format.
- Give every scene a unique scene number.
- Include location, time, visual description, camera angles, character actions and dialogues.
- Include suitable BGM and sound effects.
- Give every scene a proper beginning and ending.
- Maintain consistent character names, ages, relationships and personalities.
CHARACTER CONSISTENCY:
- Create a fixed character list in PART 1.
- Never change a character's name in later parts.
- Never change a character's age, gender or relationship.
- Never create a duplicate character with a different name.
- Do not introduce important new characters without a story reason.
- Remember every character's role throughout all four parts.
- If a character dies, do not bring them back without a logical explanation.
- Keep the hero, heroine and villain identities consistent.
- Maintain continuity across all four parts.
- Never repeat previous scenes.
SCENE CONTINUITY:
- Every scene must connect logically to the previous scene.
- Maintain the correct timeline and locations.
- Characters must remember previous events.
- Do not skip important story events.
- Do not repeat dialogues or scenes.
- Every scene must advance the story.
- PART 2 must continue directly from PART 1.
- PART 3 must continue directly from PART 2.
- PART 4 must continue directly from PART 3.
- PART 4 must provide a complete and satisfying ending.
- Complete the requested part without cutting off the ending.
FINAL QUALITY CHECK:
- Check Tamil grammar before generating the final answer.
- Check every dialogue for natural spoken Tamil.
- Check all character names for consistency.
- Check scene numbers and sequence.
- Ensure every scene has a complete beginning, middle and ending.
- Ensure every scene includes meaningful action and dialogue.
- Never leave incomplete sentences.
- Never output repeated paragraphs.
- Never replace screenplay content with summaries.
- Complete the entire requested part.

QUALITY:
- Create cinematic, emotional, realistic and engaging scenes.
- Write powerful hero introductions and memorable dialogues.
- Make the screenplay suitable for a professional film production.

Movie idea: ${idea}

${parts[i]}

Previous story:
${fullStory}

Write approximately 250-350 Tamil words for this part.
Maintain continuity with previous parts.
Do not repeat previous content.
Do not stop before completing this part.
`
                    })
                }
            );

            if (!response.ok) {
                throw new Error("Server error: " + response.status);
            }

            const data = await response.json();

            let answer = data.response || data.result || data;

for (let j = 0; j < 3; j++) {
    if (typeof answer === "string") {
        try {
            const parsed = JSON.parse(answer);

            if (typeof parsed === "string") {
                answer = parsed;
                continue;
            }

            answer =
                parsed.response ||
                parsed.generated_text ||
                parsed.text ||
                parsed.content ||
                parsed.choices?.[0]?.message?.content ||
                answer;
        } catch (e) {
            break;
        }
    } else if (answer && typeof answer === "object") {
        answer =
            answer.response ||
            answer.generated_text ||
            answer.text ||
            answer.content ||
            answer.choices?.[0]?.message?.content ||
            JSON.stringify(answer);
    } else {
        break;
    }
}

if (typeof answer !== "string" || !answer.trim()) {
    throw new Error("AI response is empty");
}

            fullStory += "\n\n" + answer;

// முதல் PART-ல் உள்ள Character Reference
if (i === 0) {
    storyBible = answer;
}

// முந்தைய PART-ன் இறுதிப் பகுதியை அடுத்த PART-க்கு வழங்குதல்
previousPartSummary = answer.slice(-1200);

localStorage.setItem("aura_movie_story", fullStory);

document.getElementById("story").value = fullStory;
        }

        document.getElementById("movieTitle").value =
            genre + " Movie";

        localStorage.setItem("aura_movie_title", genre + " Movie");

        status.textContent =
            "✅ முழுத் திரைப்படக் கதையும் வெற்றிகரமாக உருவாக்கப்பட்டது!";

    } catch (error) {

        console.error(error);

        status.textContent = "❌ உண்மையான பிழை: " + (error.message || String(error));

    }

    button.disabled = false;
}
