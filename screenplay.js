// ========================================
// AURA-2K19 FULL SCREENPLAY GENERATOR
// ========================================

(function () {

    function createScreenplayStudio() {

        if (document.getElementById("screenplay-panel")) {
            return;
        }

        const nav = document.querySelector(".navigation");
        const main = document.querySelector("main");

        if (!nav || !main) return;

        // Navigation Button

        const navButton = document.createElement("button");

        navButton.className = "tab";
        navButton.textContent = "🎬 Screenplay";

        navButton.onclick = function () {
            document.querySelectorAll(".panel").forEach(p => {
                p.classList.remove("active");
            });

            document.querySelectorAll(".tab").forEach(b => {
                b.classList.remove("active");
            });

            panel.classList.add("active");
            navButton.classList.add("active");
        };

        nav.appendChild(navButton);

        // Screenplay Panel

        const panel = document.createElement("section");

        panel.id = "screenplay-panel";
        panel.className = "panel";

        panel.innerHTML = `

            <h2>🎬 FULL SCREENPLAY GENERATOR</h2>

            <p>Convert your movie story into a
            professional cinematic screenplay.</p>

            <label>Movie Title</label>

            <input
                id="sp-title"
                type="text"
                placeholder="Enter Movie Title"
            >

            <label>Movie Story</label>

            <textarea
                id="sp-story"
                rows="12"
                placeholder="Your movie story..."
            ></textarea>

            <label>Screenplay Language</label>

            <select id="sp-language">
                <option value="Tamil">Tamil</option>
                <option value="English">English</option>
                <option value="Tamil and English">
                    Tamil + English
                </option>
            </select>

            <label>Screenplay Format</label>

            <select id="sp-format">

                <option value="Professional Film Screenplay">
                    Professional Screenplay
                </option>

                <option value="Detailed Cinematic Screenplay">
                    Detailed Cinematic Screenplay
                </option>

            </select>

            <button id="sp-generate">
                🎬 GENERATE FULL SCREENPLAY
            </button>

            <p id="sp-status"></p>

            <h3>📜 Screenplay Output</h3>

            <textarea
                id="sp-output"
                rows="20"
                placeholder="Your complete screenplay will appear here..."
            ></textarea>

            <button id="sp-save">
                💾 SAVE SCREENPLAY
            </button>

            <button id="sp-download">
                📥 DOWNLOAD SCREENPLAY
            </button>

        `;

        main.appendChild(panel);

        // Load Existing Story

        const existingStory =
            document.getElementById("story");

        const existingTitle =
            document.getElementById("movieTitle");

        document.getElementById("sp-story").value =
            existingStory ? existingStory.value : "";

        document.getElementById("sp-title").value =
            existingTitle ? existingTitle.value : "";

        // Generate Screenplay

        document.getElementById("sp-generate")
            .addEventListener("click", generateScreenplay);

        // Save Screenplay

        document.getElementById("sp-save")
            .addEventListener("click", function () {

                const output =
                    document.getElementById("sp-output").value;

                if (!output.trim()) {
                    alert("Generate screenplay first!");
                    return;
                }

                localStorage.setItem(
                    "aura_screenplay",
                    output
                );

                alert("Screenplay Saved Successfully!");

            });

        // Download Screenplay

        document.getElementById("sp-download")
            .addEventListener("click", function () {

                const output =
                    document.getElementById("sp-output").value;

                if (!output.trim()) {
                    alert("No screenplay available!");
                    return;
                }

                const blob = new Blob(
                    [output],
                    { type: "text/plain;charset=utf-8" }
                );

                const url = URL.createObjectURL(blob);

                const link = document.createElement("a");

                link.href = url;
                link.download = "AURA-FULL-SCREENPLAY.txt";

                link.click();

                URL.revokeObjectURL(url);

            });

    }

    // ========================================
    // AI SCREENPLAY GENERATION
    // ========================================

    async function generateScreenplay() {

        const title =
            document.getElementById("sp-title").value.trim();

        const story =
            document.getElementById("sp-story").value.trim();

        const language =
            document.getElementById("sp-language").value;

        const format =
            document.getElementById("sp-format").value;

        const status =
            document.getElementById("sp-status");

        const button =
            document.getElementById("sp-generate");

        const output =
            document.getElementById("sp-output");

        if (!story) {
            alert("Please enter your movie story!");
            return;
        }

        const prompt = `
You are a professional Indian film screenplay writer.

Convert the following movie story into a complete
professional cinematic screenplay.

MOVIE TITLE: ${title}

LANGUAGE: ${language}

FORMAT: ${format}

STORY:
${story}

Include:

1. Movie Title
2. Genre
3. Main Characters
4. Scene Numbers
5. Scene Locations
6. INT / EXT descriptions
7. DAY / NIGHT
8. Visual Action Descriptions
9. Character Names
10. Natural Character Dialogues
11. Emotional Expressions
12. Camera Angles
13. Camera Movements
14. Background Music
15. Sound Effects
16. Scene Transitions
17. Climax
18. Ending

Write detailed cinematic scenes.

Maintain the original story and character identities.

Do not invent unrelated storylines.

Produce the screenplay in ${language}.
`;

        button.disabled = true;

        status.textContent =
            "⏳ AURA AI is creating your screenplay...";

        output.value = "";

        try {

            const response = await fetch(
                "https://aurak2k19-ai.aura2k19-3.workers.dev",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        message: prompt
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.error || "AI Server Error"
                );
            }

            const answer =
                data.response || data.result;

            if (!answer) {
                throw new Error(
                    "Screenplay response is empty."
                );
            }

            output.value =
                typeof answer === "string"
                    ? answer
                    : JSON.stringify(answer, null, 2);

            status.textContent =
                "✅ Screenplay Generated Successfully!";

        } catch (error) {

            status.textContent =
                "❌ Error: " + error.message;

        } finally {

            button.disabled = false;

        }

    }

    // Initialize

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            createScreenplayStudio
        );

    } else {

        createScreenplayStudio();

    }

})();
