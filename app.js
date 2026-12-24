"use strict";

// ==========================================
// AURA-2K19 FILM STUDIO
// COMPLETE APP.JS - UPDATED VERSION
// ==========================================

const $ = id => document.getElementById(id);

let db = null;

let characters = [];
let sceneSentences = [];
let sceneAssignments = {};
let sceneImages = {};

let uploadedVideoURL = null;
let generationInProgress = false;

// ==========================================
// DATABASE
// ==========================================

const DB_NAME = "AURA_FILM_STUDIO";
const DB_VERSION = 1;
const STORE_NAME = "characters";

function openDatabase() {
    return new Promise((resolve, reject) => {

        if (!window.indexedDB) {
            reject(new Error("IndexedDB is not supported."));
            return;
        }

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

        if (!db) {
            reject(new Error("Database is not ready."));
            return;
        }

        const transaction = db.transaction(
            STORE_NAME,
            "readwrite"
        );

        transaction.objectStore(STORE_NAME).put(character);

        transaction.oncomplete = () => resolve(true);
        transaction.onerror = () => reject(transaction.error);
    });
}

// ==========================================
// DATABASE DELETE
// ==========================================

function deleteCharacterFromDB(id) {

    return new Promise((resolve, reject) => {

        if (!db) {
            reject(new Error("Database is not ready."));
            return;
        }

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

        if (!db) {
            reject(new Error("Database is not ready."));
            return;
        }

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

    if (!nameInput || !photoInput) return;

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

    if (!db) {
        alert("Database is not ready. Please refresh the page.");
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

        const title = document.createElement("h3");
        title.textContent = character.name;

        const originalLabel = document.createElement("p");
        originalLabel.textContent = "Original Photo";

        const originalImage = document.createElement("img");

        originalImage.src = character.photo;
        originalImage.alt = character.name + " Original";

        originalImage.style.width = "100%";
        originalImage.style.maxWidth = "160px";
        originalImage.style.borderRadius = "12px";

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

    const title = $("movieTitle")?.value.trim() || "";
    const story = $("story")?.value.trim() || "";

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

            if ($("story")) {
                $("story").value = e.target.result;
            }

            alert("Script loaded successfully!");
        };

        reader.readAsText(file);
    });
}

// ==========================================
// GENERATE SCENES
// ==========================================

function generateScenes() {

    const story = $("story")?.value.trim() || "";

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

        const characterPreview = document.createElement("div");

        characterPreview.className = "scene-character-preview";

        characterSelect.addEventListener("change", function() {

            sceneAssignments[index] = [...this.selectedOptions]
                .map(option => Number(option.value));

            displaySceneCharacters(index, characterPreview);
        });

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

        const label = document.createElement("p");

        label.textContent = "Select Characters:";

        scene.appendChild(heading);
        scene.appendChild(description);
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

    const prompt = `
        Cinematic movie scene,
        ${sentence},
        Characters: ${names},
        realistic cinematic lighting,
        detailed environment,
        professional movie composition,
        high quality film still.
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

    const dialogue = $("dialogue")?.value.trim() || "";
    const language = $("voiceLanguage")?.value || "ta-IN";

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
// AURA AI STORY GENERATOR UI
// ==========================================

function setupMovieStoryGenerator() {

    const panel = $("script");

    if (!panel) return;

    if ($("aura-story-generator")) return;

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

        <textarea
            id="auraIdea"
            placeholder="உங்கள் திரைப்படக் கதையின் சிறிய ஐடியாவை எழுதுங்கள்..."
            rows="5"
            style="width:100%;padding:12px;"
        ></textarea>

        <button
            id="auraGenerateStory"
            style="padding:14px;background:#7c3aed;color:white;border:0;border-radius:8px;width:100%;"
        >
            ✨ GENERATE FULL MOVIE STORY
        </button>

        <p id="auraStoryStatus"></p>
    `;

    panel.insertBefore(section, panel.firstChild);

    $("auraGenerateStory").addEventListener(
        "click",
        generateAuraMovieStory
    );
}

// ==========================================
// READ AI RESPONSE
// ==========================================

function extractAIText(data) {

    let answer = data;

    for (let i = 0; i < 5; i++) {

        if (typeof answer === "string") {

            const trimmed = answer.trim();

            if (!trimmed) return "";

            try {

                const parsed = JSON.parse(trimmed);

                if (parsed && typeof parsed === "object") {
                    answer = parsed;
                    continue;
                }

                return parsed;

            } catch(error) {

                return trimmed;
            }
        }

        if (answer && typeof answer === "object") {

            answer =
                answer.response ??
                answer.result ??
                answer.generated_text ??
                answer.text ??
                answer.content ??
                answer.choices?.[0]?.message?.content ??
                answer.choices?.[0]?.text ??
                "";

            continue;
        }

        break;
    }

    return typeof answer === "string"
        ? answer.trim()
        : "";
}

// ==========================================
// CLEAN AI OUTPUT
// ==========================================

function cleanPartOutput(rawText, partNumber, firstSceneNumber) {

    let text = String(rawText || "").trim();

    text = text
        .replace(/^```(?:text|markdown)?\s*/i, "")
        .replace(/\s*```$/i, "")
        .trim();

    // Extract continuity summary.
    let summary = "";

    const summaryMatch = text.match(
        /(?:CONTINUITY SUMMARY|STORY CONTINUITY SUMMARY|தொடர்ச்சிக் குறிப்பு)\s*[:：]?([\s\S]*)$/i
    );

    if (summaryMatch) {

        summary = summaryMatch[1].trim();

        text = text.slice(0, summaryMatch.index).trim();
    }

    // Remove repeated PART headings.
    text = text.replace(
        /^\s*PART\s+[1-4].*$/gim,
        ""
    ).trim();

    // Normalize scene numbers.
    const lines = text.split(/\r?\n/);

    let sceneCount = 0;
    let waitingForSceneNumber = false;

    const cleanedLines = [];

    for (let i = 0; i < lines.length; i++) {

        let line = lines[i];

        const trimmed = line.trim();

        if (
            /^\d+\s*[:：.]?$/.test(trimmed) &&
            waitingForSceneNumber
        ) {

            sceneCount++;

            cleanedLines.push(
                "SCENE " + (firstSceneNumber + sceneCount - 1) + ":"
            );

            waitingForSceneNumber = false;

            continue;
        }

        waitingForSceneNumber = false;

        const sceneMatch = trimmed.match(
            /^(?:SCENE(?:\s+NUMBER)?|காட்சி)\s*(?:NO\.?\s*)?[:#-]?\s*(\d+)\s*[:：.-]?\s*$/i
        );

        if (sceneMatch) {

            sceneCount++;

            cleanedLines.push(
                "SCENE " + (firstSceneNumber + sceneCount - 1) + ":"
            );

            continue;
        }

        const incompleteSceneMatch = trimmed.match(
            /^(?:SCENE(?:\s+NUMBER)?|காட்சி)\s*(?:NO\.?\s*)?[:#-]?\s*$/i
        );

        if (incompleteSceneMatch) {

            waitingForSceneNumber = true;

            continue;
        }

        cleanedLines.push(line);
    }

    text = cleanedLines.join("\n").trim();

    return {
        screenplay: text,
        summary: summary,
        sceneCount: sceneCount
    };
}

// ==========================================
// EXTRACT CHARACTER BIBLE
// ==========================================

function extractCharacterBible(text) {

    const match = text.match(
        /(?:CHARACTER BIBLE|CHARACTER LIST|கதாபாத்திரங்கள்)\s*[:：]?([\s\S]*?)(?=SCENE\s+\d+\s*:|$)/i
    );

    if (match && match[1].trim()) {
        return match[1].trim().slice(0, 5000);
    }

    return text.slice(0, 1800);
}

// ==========================================
// SAVE STORY PROGRESS
// ==========================================

function saveStoryProgress(parts, genre) {

    const fullStory = parts
        .map((part, index) => {

            return (
                "========== PART " +
                (index + 1) +
                " ==========\n\n" +
                part
            );

        })
        .join("\n\n");

    localStorage.setItem(
        "aura_movie_story_parts",
        JSON.stringify(parts)
    );

    localStorage.setItem(
        "aura_movie_story",
        fullStory
    );

    localStorage.setItem(
        "aura_movie_genre",
        genre
    );

    if ($("story")) {
        $("story").value = fullStory;
    }

    return fullStory;
}

// ==========================================
// FOUR PART MOVIE GENERATOR
// ==========================================

async function generateAuraMovieStory() {

    if (generationInProgress) return;

    const genre = $("auraGenre")?.value || "Action";
    const idea = $("auraIdea")?.value.trim() || "";

    const status = $("auraStoryStatus");
    const button = $("auraGenerateStory");

    if (!idea) {
        alert("முதலில் உங்கள் கதை ஐடியாவை எழுதுங்கள்.");
        return;
    }

    if (!status || !button) return;

    const confirmed = confirm(
        "புதிய திரைப்படக் கதையை உருவாக்கவா? ஏற்கெனவே உள்ள AURA AI உருவாக்கிய கதை மாற்றப்படும்."
    );

    if (!confirmed) return;

    generationInProgress = true;
    button.disabled = true;

    const generatedParts = [];

    let storyBible = "";
    let previousPartSummary = "";

    const sceneRanges = [
        "SCENE 1 முதல் SCENE 7 வரை",
        "SCENE 8 முதல் SCENE 14 வரை",
        "SCENE 15 முதல் SCENE 21 வரை",
        "SCENE 22 முதல் SCENE 28 வரை"
    ];

    const firstSceneNumbers = [1, 8, 15, 22];

    const partInstructions = [

        // PART 1

        `PART 1 — WORLD & CHARACTER INTRODUCTION

திரைப்படத்தின் உலகம், பின்னணி, காலம் மற்றும் முக்கிய கதாபாத்திரங்களை அறிமுகப்படுத்துங்கள்.

முதலில் CHARACTER BIBLE என்ற தலைப்பில் கதாபாத்திரப் பட்டியலை உருவாக்குங்கள்.

ஒவ்வொரு கதாபாத்திரத்திற்கும்:
- பெயர்
- வயது
- தோற்றம்
- குணாதிசயம்
- நோக்கம்
- உறவுகள்

ஆகிய விவரங்களை வழங்குங்கள்.

கதாநாயகன், கதாநாயகி, வில்லன் மற்றும் முக்கிய துணைக் கதாபாத்திரங்களை உருவாக்குங்கள்.

முதல் காட்சியிலேயே பார்வையாளர்களின் ஆர்வத்தைத் தூண்டும் Opening இருக்க வேண்டும்.

கதாநாயகனின் வாழ்க்கை, நோக்கம் மற்றும் பிரச்சினையை அறிமுகப்படுத்துங்கள்.

வில்லனின் நோக்கத்தையும் ஆபத்தையும் காட்டுங்கள்.

பகுதியின் முடிவில் பெரிய திருப்பம் இருக்க வேண்டும்.`,

        // PART 2

        `PART 2 — STORY DEVELOPMENT & CONFLICT

PART 1 முடிந்த இடத்திலிருந்து கதையை நேரடியாகத் தொடருங்கள்.

புதிய பிரச்சினைகள் மற்றும் சவால்களை உருவாக்குங்கள்.

கதாபாத்திரங்களின் உறவுகளை ஆழப்படுத்துங்கள்.

கதைக்குப் பொருத்தமான காதல், நட்பு, குடும்ப உணர்வு மற்றும் துரோகம் போன்ற அம்சங்களைச் சேர்க்கலாம்.

வில்லனின் திட்டங்களைத் தீவிரப்படுத்துங்கள்.

கதாநாயகன் எதிர்பாராத சிக்கல்களை எதிர்கொள்ள வேண்டும்.

ஏற்கெனவே நடந்த சம்பவங்களை மீண்டும் எழுதக்கூடாது.

பகுதியின் முடிவில் அதிர்ச்சியான திருப்பம் இருக்க வேண்டும்.`,

        // PART 3

        `PART 3 — BIG REVELATION & INTERVAL BLOCK

முந்தைய இரண்டு பகுதிகளின் தொடர்ச்சியாக கதையை எழுதுங்கள்.

இதுவரை மறைக்கப்பட்ட முக்கிய ரகசியங்களை வெளிப்படுத்துங்கள்.

பார்வையாளர்கள் எதிர்பார்க்காத அதிர்ச்சியான உண்மையை வெளிப்படுத்துங்கள்.

கதாநாயகனின் வாழ்க்கையை மாற்றும் சம்பவத்தை உருவாக்குங்கள்.

வில்லனின் உண்மையான நோக்கம் அல்லது பின்னணியை வெளிப்படுத்துங்கள்.

உணர்ச்சிகரமான மோதல்களையும் வலுவான வசனங்களையும் உருவாக்குங்கள்.

இந்தப் பகுதியின் முடிவில் பிரம்மாண்டமான INTERVAL BLOCK கட்டாயம் இடம்பெற வேண்டும்.

INTERVAL BLOCK-ல்:

VISUAL DESCRIPTION:
CAMERA ANGLE:
ACTION:
CHARACTER DIALOGUES:
BGM:
SOUND EFFECTS:
INTERVAL TITLE:

ஆகியவை இடம்பெற வேண்டும்.

Interval Twist பார்வையாளர்களை அடுத்த பகுதியைப் பார்க்க ஆவலாக வைக்க வேண்டும்.`,

        // PART 4

        `PART 4 — CLIMAX & COMPLETE ENDING

PART 3-ன் Interval சம்பவத்திலிருந்து கதையை நேரடியாகத் தொடருங்கள்.

கதாநாயகன் தனது மிகப்பெரிய சவாலை எதிர்கொள்ள வேண்டும்.

வில்லனின் திட்டங்களுக்கு இறுதித் தீர்வு கொடுக்க வேண்டும்.

கதாநாயகனுக்கும் வில்லனுக்கும் இடையே வலுவான இறுதிப் போராட்டம் உருவாக்குங்கள்.

Action, Emotion, Suspense மற்றும் Drama ஆகியவை கதைக்குப் பொருத்தமாக இருக்க வேண்டும்.

முக்கிய கதாபாத்திரங்களின் கதைகளுக்கும் சரியான முடிவு கொடுக்க வேண்டும்.

முன்பு அறிமுகப்படுத்திய ரகசியங்கள் மற்றும் பிரச்சினைகளுக்கு விளக்கம் கொடுக்க வேண்டும்.

வில்லன் எளிதில் தோற்கக்கூடாது.

இறுதியில்:
- உணர்ச்சிகரமான Climax.
- வலுவான இறுதிக்காட்சி.
- கதையின் முழுமையான தீர்வு.
- THE END.

கதையை பாதியில் நிறுத்தாமல் முழுமையாக முடிக்கவும்.`
    ];

    try {

        // Clear previous generated story.
        localStorage.removeItem("aura_movie_story_parts");

        localStorage.removeItem("aura_movie_story");

        if ($("story")) {
            $("story").value = "";
        }

        // Generate each part sequentially.
        for (let i = 0; i < 4; i++) {

            status.textContent =
                "🎬 AURA AI திரைப்படத்தை எழுதுகிறது... PART " +
                (i + 1) + " / 4";

            const message = `

You are a professional Indian film director,
screenwriter and Tamil dialogue writer.

MOVIE GENRE:
${genre}

MOVIE IDEA:
${idea}

LANGUAGE RULES:

- முழுக் கதையையும் இயல்பான, தெளிவான தமிழில் எழுதுங்கள்.
- தமிழ் இலக்கணம் மற்றும் எழுத்துப்பிழைகளைச் சரிபாருங்கள்.
- வசனங்கள் உண்மையான மனிதர்கள் பேசுவது போல இருக்க வேண்டும்.
- தேவையற்ற ஆங்கில வார்த்தைகளைப் பயன்படுத்தாதீர்கள்.
- SCENE, LOCATION, CAMERA ANGLE, BGM போன்ற தொழில்நுட்ப வார்த்தைகளை ஆங்கிலத்தில் பயன்படுத்தலாம்.

CHARACTER CONTINUITY RULES:

- PART 1-ல் நிர்ணயிக்கப்பட்ட கதாபாத்திரப் பெயர்களை மாற்றக்கூடாது.
- வயது, தோற்றம், உறவுகள் மற்றும் குணாதிசயங்கள் மாறக்கூடாது.
- ஒரே கதாபாத்திரத்திற்கு வேறு பெயர் உருவாக்கக்கூடாது.
- இறந்த கதாபாத்திரங்கள் காரணமின்றி மீண்டும் உயிருடன் வரக்கூடாது.
- புதிய கதாபாத்திரங்களைத் தேவையான காரணத்துடன் மட்டுமே அறிமுகப்படுத்துங்கள்.

STORY CONTINUITY RULES:

- ஒவ்வொரு PART-ம் முந்தைய PART முடிந்த இடத்திலிருந்து தொடர வேண்டும்.
- முந்தைய காட்சிகளை மீண்டும் எழுதக்கூடாது.
- நடந்த சம்பவங்களை மாற்றக்கூடாது.
- கதையின் காலம் மற்றும் இடம் சரியாக இருக்க வேண்டும்.
- ஒவ்வொரு காட்சிக்கும் அடுத்த காட்சிக்கும் தொடர்பு இருக்க வேண்டும்.
- PART 4-ல் கதைக்கு முழுமையான முடிவு கொடுக்க வேண்டும்.

SCREENPLAY FORMAT:

ஒவ்வொரு காட்சிக்கும் இந்த வடிவத்தைப் பயன்படுத்துங்கள்:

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

SCENE NUMBERING — VERY IMPORTANT:

${sceneRanges[i]}

இந்த PART-க்குக் கொடுக்கப்பட்ட SCENE NUMBER-களை மட்டுமே பயன்படுத்துங்கள்.

இந்த PART-ல் சரியாக 7 SCENES எழுதுங்கள்.

ஒவ்வொரு காட்சிக்கும் தனித்தனி SCENE heading இருக்க வேண்டும்.

SCENE 1:
SCENE 2:

என்ற வடிவத்தில் எழுதுங்கள். கொடுக்கப்பட்ட வரம்புக்கு ஏற்ப எண்களை மாற்றுங்கள்.

முந்தைய PART-ன் Scene Number-களை மீண்டும் பயன்படுத்தக்கூடாது.

CURRENT PART INSTRUCTIONS:

${partInstructions[i]}

CHARACTER REFERENCE:

${storyBible || "இது முதல் PART. கதாபாத்திரங்களை உருவாக்குங்கள்."}

PREVIOUS PART ENDING AND CONTINUITY:

${previousPartSummary || "இது முதல் PART. புதிய கதையைத் தொடங்குங்கள்."}

PREVIOUS PARTS:

${i === 0
    ? "இது முதல் PART."
    : "முந்தைய PART-களில் நடந்த சம்பவங்களை மாற்றவோ மீண்டும் எழுதவோ கூடாது. அவற்றின் தொடர்ச்சியாக மட்டும் எழுதுங்கள்."
}

CURRENT PART:
PART ${i + 1} / 4

இந்த PART-க்கான திரைக்கதையை மட்டும் எழுதுங்கள்.

முந்தைய PART-களை மீண்டும் எழுதாதீர்கள்.

விளக்கம், JSON அல்லது சிந்தனை முறையை எழுதாதீர்கள்.

PART முடிவில் கீழ்க்கண்ட வடிவத்தில் தொடர்ச்சிக் குறிப்பைச் சேர்க்கவும்:

CONTINUITY SUMMARY:

- இந்தப் பகுதியில் நடந்த முக்கிய சம்பவங்கள்.
- கதாபாத்திரங்களின் தற்போதைய நிலை.
- கதாபாத்திரங்கள் இருக்கும் இடங்கள்.
- வெளிப்படுத்தப்பட்ட ரகசியங்கள்.
- இன்னும் தீர்க்கப்படாத பிரச்சினைகள்.
- அடுத்த PART தொடர வேண்டிய இடம்.

இந்த CONTINUITY SUMMARY இறுதி திரைக்கதையின் பகுதியாக இருக்காது. அடுத்த PART-க்கு மட்டுமே பயன்படுத்தப்படும்.

`;

            // Send request to Cloudflare Worker.
            const response = await fetch(
                "https://aura2k19-ai.aura2k19-3.workers.dev",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        message: message
                    })
                }
            );

            let data;

            try {
                data = await response.json();
            } catch(error) {
                throw new Error(
                    "AI Server பதிலைப் படிக்க முடியவில்லை."
                );
            }

            if (!response.ok) {

                throw new Error(
                    data.error ||
                    data.message ||
                    "AI Server Error: " + response.status
                );
            }

            const answer = extractAIText(data);

            if (!answer) {
                throw new Error("AI response is empty.");
            }

            // Save character bible from PART 1.
            if (i === 0) {
                storyBible = extractCharacterBible(answer);

                localStorage.setItem(
                    "aura_movie_character_bible",
                    storyBible
                );
            }

            // Clean and normalize scene numbering.
            const cleaned = cleanPartOutput(
                answer,
                i + 1,
                firstSceneNumbers[i]
            );

            if (!cleaned.screenplay) {
                throw new Error(
                    "PART " + (i + 1) + " திரைக்கதை காலியாக உள்ளது."
                );
            }

            // Save continuity summary.
            if (cleaned.summary) {

                previousPartSummary = cleaned.summary;

            } else {

                previousPartSummary =
                    cleaned.screenplay.slice(-2000);
            }

            localStorage.setItem(
                "aura_movie_previous_summary",
                previousPartSummary
            );

            // Add this part only once.
            generatedParts[i] = cleaned.screenplay;

            // Save immediately after each successful part.
            saveStoryProgress(generatedParts, genre);

            const warning = cleaned.sceneCount !== 7
                ? " (குறிப்பு: AI உருவாக்கிய Scene headings எண்ணிக்கை " +
                  cleaned.sceneCount + " மட்டுமே.)"
                : "";

            status.textContent =
                "✅ PART " + (i + 1) +
                " முடிந்தது. " +
                (i < 3 ? "அடுத்த PART உருவாகிறது..." : "திரைக்கதை முடிந்தது!") +
                warning;
        }

        // Final movie title.
        const movieTitle = genre + " Movie";

        if ($("movieTitle")) {
            $("movieTitle").value = movieTitle;
        }

        localStorage.setItem(
            "aura_movie_title",
            movieTitle
        );

        status.textContent =
            "✅ நான்கு PART-களும் உருவாக்கப்பட்டு சேமிக்கப்பட்டன!";

        alert(
            "AURA AI திரைப்படத் திரைக்கதை உருவாக்கம் முடிந்தது!"
        );

    } catch(error) {

        console.error("AURA AI Story Error:", error);

        status.textContent =
            "❌ பிழை: " + (error.message || String(error)) +
            "\n\nஏற்கெனவே வெற்றிகரமாக உருவான PART-கள் சேமிக்கப்பட்டுள்ளன.";

    } finally {

        generationInProgress = false;

        button.disabled = false;
    }
}
// ==========================================
// INITIALIZE APP
// ==========================================

async function initializeApp() {

    // Load script and setup UI first.
    loadScript();

    setupScriptUpload();
    setupVideoEditor();
    setupLanguageButton();
    setupMovieStoryGenerator();

    restoreScenes();

    try {

        await openDatabase();

        await loadCharacters();

        console.log("AURA DATABASE READY");

    } catch(error) {

        console.error("Database initialization error:", error);

        alert(
            "Character Database loading failed. Other Studio features may still work. Please refresh the page."
        );
    }

    console.log("AURA-2K19 FILM STUDIO READY");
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
window.generateAuraMovieStory = generateAuraMovieStory;

// ==========================================
// START APP
// ==========================================

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initializeApp,
        { once: true }
    );

} else {

    initializeApp();
}
