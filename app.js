const $ = id => document.getElementById(id);

// ==================================
// DATABASE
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

            try {
                await saveCharacterDB(character);
                displayCharacters();
                renderAllScenes();
            } catch(error) {
                console.error(error);
                alert("Character Update செய்ய முடியவில்லை!");
            }
        };

        const remove = document.createElement("button");
        remove.textContent = "Delete / நீக்கு";

        remove.onclick = async () => {
            if (!confirm("இந்த Character-ஐ நீக்க வேண்டுமா?")) return;

            try {
                await deleteCharacterDB(character.id);

                characters = characters.filter(
                    item => item.id !== character.id
                );

                removeCharacterFromScenes(character.id);

                displayCharacters();
                renderAllScenes();

            } catch(error) {
                console.error(error);
                alert("Character Delete செய்ய முடியவில்லை!");
            }
        };

        card.append(name, image, edit, remove);

        list.appendChild(card);
    });

    updateSceneCharacterOptions();
}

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
// SCENE STORAGE
// ==================================

let sceneAssignments = {};

try {
    sceneAssignments = JSON.parse(
        localStorage.getItem("auraSceneAssignments") || "{}"
    );
} catch(error) {
    sceneAssignments = {};
}

let sceneSentences = [];

let sceneImages = {};

try {
    sceneImages = JSON.parse(
        localStorage.getItem("auraSceneImages") || "{}"
    );
} catch(error) {
    sceneImages = {};
}

function saveSceneAssignments() {
    localStorage.setItem(
        "auraSceneAssignments",
        JSON.stringify(sceneAssignments)
    );
}

function saveSceneSentences() {
    localStorage.setItem(
        "auraSceneSentences",
        JSON.stringify(sceneSentences)
    );
}

function saveSceneImages() {
    localStorage.setItem(
        "auraSceneImages",
        JSON.stringify(sceneImages)
    );
}

// ==================================
// AUTOMATIC CHARACTER DETECTION
// ==================================

function detectCharactersInScene(sentence) {
    const sceneText = sentence.toLocaleLowerCase();

    const detectedCharacters = [];

    characters.forEach(character => {
        const characterName = character.name
            .trim()
            .toLocaleLowerCase();

        if (!characterName) return;

        if (sceneText.includes(characterName)) {
            detectedCharacters.push(String(character.id));
        }
    });

    return detectedCharacters;
}

// ==================================
// AUTOMATIC SCENE GENERATOR
// ==================================

function generateScenes() {
    const story = $("story").value.trim();

    if (!story) {
        alert("முதலில் Script எழுதுங்கள்!");
        showPanel("script");
        return;
    }

    if (characters.length === 0) {
        alert("முதலில் Characters பகுதியில் Character சேர்க்கவும்!");
        showPanel("characters");
        return;
    }

    sceneSentences = story
        .split(/[.!?।\n]+/)
        .map(item => item.trim())
        .filter(item => item.length > 0);

    sceneAssignments = {};
    sceneImages = {};

    let assignedCount = 0;

    sceneSentences.forEach((sentence, index) => {
        const detected = detectCharactersInScene(sentence);

        sceneAssignments[index] = detected;

        if (detected.length > 0) {
            assignedCount++;
        }
    });

    saveSceneAssignments();
    saveSceneSentences();
    saveSceneImages();

    renderAllScenes();

    alert(
        sceneSentences.length +
        " Scenes Created!\n\n" +
        assignedCount +
        " Scenes-ல் Characters தானாக கண்டறியப்பட்டுள்ளன."
    );
}

// ==================================
// AI SCENE IMAGE GENERATION
// ==================================

function generateSceneImage(index, button, preview, status) {

    const sentence = sceneSentences[index];

    if (!sentence) {
        alert("Scene கிடைக்கவில்லை!");
        return;
    }

    const now = Date.now();

    const lastTime = Number(
        localStorage.getItem("auraLastImageTime") || 0
    );

    const remaining = 45000 - (now - lastTime);

    if (remaining > 0) {
        alert(
            "அடுத்த படத்தை உருவாக்க இன்னும் " +
            Math.ceil(remaining / 1000) +
            " விநாடிகள் காத்திருக்கவும்."
        );
        return;
    }

    const selectedIds = sceneAssignments[index] || [];

    const selectedNames = selectedIds.map(id => {
        const character = characters.find(
            item => String(item.id) === String(id)
        );

        return character ? character.name : "";
    }).filter(Boolean);

    const movieTitle = $("movieTitle")
        ? $("movieTitle").value.trim()
        : "";

    const prompt = [
        movieTitle,
        sentence,
        "Characters: " + selectedNames.join(", "),
        "Cinematic realistic movie still",
        "Professional film lighting",
        "Detailed background and environment",
        "Natural human anatomy",
        "Beautiful cinematic composition",
        "Widescreen 16:9",
        "High quality photography",
        "No text, no watermark"
    ].filter(Boolean).join(", ");

    const imageURL =
        "https://image.pollinations.ai/prompt/" +
        encodeURIComponent(prompt) +
        "?width=768&height=432";

    button.disabled = true;
    button.textContent = "⏳ Generating Image...";

    status.textContent =
        "AI படம் உருவாகிறது. சிறிது நேரம் காத்திருக்கவும்...";

    const image = new Image();

    image.onload = function() {

        sceneImages[index] = imageURL;

        saveSceneImages();

        localStorage.setItem(
            "auraLastImageTime",
            String(Date.now())
        );

        showSceneImage(index, preview);

        button.disabled = false;
        button.textContent = "🔄 Generate Again";

        status.textContent = "✅ Image Successfully Generated!";
    };

    image.onerror = function() {

        button.disabled = false;
        button.textContent = "🎨 Generate AI Image";

        status.textContent =
            "❌ படம் உருவாக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.";

        alert(
            "AI Image உருவாக்க முடியவில்லை.\n\n" +
            "இணைய இணைப்பு அல்லது AI சேவை பிரச்சினையாக இருக்கலாம்."
        );
    };

    image.src = imageURL;
}

// ==================================
// SHOW SCENE IMAGE
// ==================================

function showSceneImage(index, preview) {

    if (!preview || !sceneImages[index]) return;

    preview.innerHTML = "";

    const image = document.createElement("img");

    image.src = sceneImages[index];
    image.alt = "Scene " + (index + 1);

    image.onerror = () => {
        preview.textContent =
            "படத்தை மீண்டும் உருவாக்கவும்.";
    };

    const download = document.createElement("a");

    download.href = sceneImages[index];
    download.download = "AURA-Scene-" + (index + 1) + ".jpg";
    download.target = "_blank";
    download.rel = "noopener";

    download.className = "download-scene-image";
    download.textContent = "⬇ Download Image";

    preview.append(image, download);
}

// ==================================
// RENDER ALL SCENES
// ==================================

function renderAllScenes() {

    const sceneList = $("sceneList");

    if (!sceneList) return;

    sceneList.innerHTML = "";

    sceneSentences.forEach((sentence, index) => {

        const scene = document.createElement("div");
        scene.className = "scene-card";

        const heading = document.createElement("h3");
        heading.textContent = "Scene " + (index + 1);

        const description = document.createElement("p");
        description.textContent = sentence;

        const label = document.createElement("h4");
        label.textContent = "👥 Characters / கதாபாத்திரங்கள்";

        const autoInfo = document.createElement("p");
        autoInfo.className = "selected-character-info";
        autoInfo.textContent = "🤖 Automatic Character Detection";

        const characterGrid = document.createElement("div");
        characterGrid.className = "scene-character-grid";
        characterGrid.dataset.scene = index;

        characters.forEach(character => {

            const card = document.createElement("label");
            card.className = "scene-character-card";

            const checkbox = document.createElement("input");

            checkbox.type = "checkbox";
            checkbox.value = String(character.id);

            checkbox.checked = (
                sceneAssignments[index] || []
            ).includes(String(character.id));

            const image = document.createElement("img");
            image.src = character.photo;
            image.alt = character.name;

            const name = document.createElement("span");
            name.textContent = character.name;

            card.append(checkbox, image, name);

            if (checkbox.checked) {
                card.classList.add("selected");
            }

            checkbox.addEventListener("change", () => {

                card.classList.toggle(
                    "selected",
                    checkbox.checked
                );

                saveSceneCharacters(index, characterGrid);

            });

            characterGrid.appendChild(card);
        });

        const selectedInfo = document.createElement("p");
        selectedInfo.className = "selected-character-info";

        // CHARACTER PREVIEW

        const previewTitle = document.createElement("h4");
        previewTitle.textContent = "🖼️ Character Preview";

        const preview = document.createElement("div");
        preview.className = "scene-preview";

        preview.textContent =
            "Character தேர்வு செய்த பிறகு Preview இங்கே காட்டப்படும்.";

        // AI IMAGE SECTION

        const imageTitle = document.createElement("h4");
        imageTitle.textContent = "🎨 AI Scene Image";

        const imageSection = document.createElement("div");
        imageSection.className = "scene-image-section";

        const generateImageButton = document.createElement("button");

        generateImageButton.className = "generate-scene-image";
        generateImageButton.textContent = "🎨 Generate AI Image";

        const imageStatus = document.createElement("p");

        imageStatus.className = "scene-image-status";

        imageStatus.textContent =
            "Scene Image உருவாக்கத் தயாராக உள்ளது.";

        const aiImagePreview = document.createElement("div");

        aiImagePreview.className = "scene-image-preview";

        imageSection.append(
            generateImageButton,
            imageStatus,
            aiImagePreview
        );

        generateImageButton.addEventListener("click", () => {
            generateSceneImage(
                index,
                generateImageButton,
                aiImagePreview,
                imageStatus
            );
        });

        if (sceneImages[index]) {
            showSceneImage(index, aiImagePreview);
            generateImageButton.textContent = "🔄 Generate Again";
        }

        // ADD EVERYTHING

        scene.append(
            heading,
            description,
            autoInfo,
            label,
            characterGrid,
            selectedInfo,
            previewTitle,
            preview,
            imageTitle,
            imageSection
        );

        sceneList.appendChild(scene);

        updateSelectedInfo(index, characterGrid, selectedInfo);

        updateScenePreview(index, characterGrid, preview);
    });
}

// ==================================
// SAVE SELECTED CHARACTERS
// ==================================

function saveSceneCharacters(sceneIndex, grid) {

    const selected = Array.from(
        grid.querySelectorAll("input:checked")
    ).map(input => input.value);

    sceneAssignments[sceneIndex] = selected;

    saveSceneAssignments();

    const scene = grid.closest(".scene-card");

    const info = scene.querySelector(
        ".selected-character-info"
    );

    const preview = scene.querySelector(
        ".scene-preview"
    );

    updateSelectedInfo(sceneIndex, grid, info);

    updateScenePreview(sceneIndex, grid, preview);
}

// ==================================
// SHOW SELECTED CHARACTER NAMES
// ==================================

function updateSelectedInfo(sceneIndex, grid, info) {

    if (!info) return;

    const selectedNames = Array.from(
        grid.querySelectorAll("input:checked")
    ).map(input => {

        const character = characters.find(
            item => String(item.id) === input.value
        );

        return character ? character.name : "";

    }).filter(Boolean);

    info.textContent = selectedNames.length
        ? "✅ Selected Characters: " + selectedNames.join(", ")
        : "⚠️ No Characters Selected";
}

// ==================================
// SCENE PHOTO PREVIEW
// ==================================

function updateScenePreview(sceneIndex, grid, preview) {

    if (!preview) return;

    preview.innerHTML = "";

    const selectedCharacters = Array.from(
        grid.querySelectorAll("input:checked")
    ).map(input => {

        return characters.find(
            item => String(item.id) === input.value
        );

    }).filter(Boolean);

    if (selectedCharacters.length === 0) {

        preview.textContent =
            "Character தேர்வு செய்த பி
