// ============================================
// AURA-2K19 SCREENPLAY STUDIO V2
// 10 PART AI SCREENPLAY GENERATOR
// ============================================

(function () {

    const API_URL =
        "https://aura2k19-ai.aura2k19-3.workers.dev";

    const TOTAL_PARTS = 10;

    function initScreenplay() {

        if (document.getElementById("screenplay-panel")) return;

        const nav = document.querySelector(".navigation");
        const main = document.querySelector("main");

        if (!nav || !main) return;

        const tab = document.createElement("button");
        tab.className = "tab";
        tab.textContent = "🎬 Screenplay";

        const panel = document.createElement("section");
        panel.id = "screenplay-panel";
        panel.className = "panel";

        panel.innerHTML = `

        <h2>🎬 AURA FULL SCREENPLAY V2</h2>

        <p>Professional AI Cinematic Screenplay Studio</p>

        <label>Movie Title</label>
        <input id="sp-title" placeholder="Enter Movie Title">

        <label>Movie Story</label>
        <textarea id="sp-story" rows="12"
        placeholder="Enter your complete movie story"></textarea>

        <label>Screenplay Language</label>

        <select id="sp-language">
            <option value="Tamil">Tamil</option>
            <option value="English">English</option>
            <option value="Tamil and English">Tamil + English</option>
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

        <hr>

        <h3>🎬 Generation Control</h3>

        <button id="sp-generate">
            🚀 START FULL SCREENPLAY
        </button>

        <button id="sp-next">
            ➡️ GENERATE NEXT PART
        </button>

        <button id="sp-all">
            🔥 GENERATE ALL 10 PARTS
        </button>

        <button id="sp-resume">
            🔄 RESUME GENERATION
        </button>

        <p id="sp-progress">Progress: 0 / 10</p>

        <p id="sp-status">Ready to generate.</p>

        <hr>

        <h3>📜 Screenplay Output</h3>

        <textarea id="sp-output"
        rows="25"
        placeholder="Your complete screenplay will appear here..."></textarea>

        <button id="sp-save">💾 SAVE SCREENPLAY</button>

        <button id="sp-download">📥 DOWNLOAD SCREENPLAY</button>

        <button id="sp-clear">🗑️ CLEAR PROJECT</button>

        `;

        main.appendChild(panel);
        nav.appendChild(tab);

        const $ = id => document.getElementById(id);

        const existingStory = $("story");
        const existingTitle = $("movieTitle");

        $("sp-story").value =
            existingStory ? existingStory.value : "";

        $("sp-title").value =
            existingTitle ? existingTitle.value : "";

        // Restore saved project

        function restoreProject() {

            const saved = localStorage.getItem(
                "aura_screenplay_project_v2"
            );

            if (!saved) return;

            try {

                const project = JSON.parse(saved);

                $("sp-output").value = project.output || "";

                $("sp-title").value =
                    project.title || $("sp-title").value;

                $("sp-story").value =
                    project.story || $("sp-story").value;

                $("sp-language").value =
                    project.language || "Tamil";

                $("sp-format").value =
                    project.format || "Professional Film Screenplay";

                window.spPart = project.part || 0;

                updateProgress();

            } catch (error) {
                console.error(error);
            }
        }

        window.spPart = 0;
        window.spBusy = false;

        function updateProgress() {

            $("sp-progress").textContent =
                "Progress: " + window.spPart +
                " / " + TOTAL_PARTS;

        }

        function saveProject() {

            const project = {

                title: $("sp-title").value,
                story: $("sp-story").value,
                language: $("sp-language").value,
                format: $("sp-format").value,
                output: $("sp-output").value,
                part: window.spPart

            };

            localStorage.setItem(
                "aura_screenplay_project_v2",
                JSON.stringify(project)
            );

        }

        // Tab Navigation

        tab.onclick = function () {

            document.querySelectorAll(".panel")
                .forEach(p => p.classList.remove("active"));

            document.querySelectorAll(".tab")
                .forEach(b => b.classList.remove("active"));

            panel.classList.add("active");
            tab.classList.add("active");

        };

        // Generate one part

        async function generatePart() {

            if (window.spBusy) return;

            const title = $("sp-title").value.trim();
            const story = $("sp-story").value.trim();

            const language = $("sp-language").value;
            const format = $("sp-format").value;

            if (!story) {
                alert("Please enter your movie story!");
                return;
            }

            if (window.spPart >= TOTAL_PARTS) {
                $("sp-status").textContent =
                    "✅ All 10 Parts Completed!";
                return;
            }

            window.spBusy = true;

            $("sp-generate").disabled = true;
            $("sp-next").disabled = true;
            $("sp-all").disabled = true;
            $("sp-resume").disabled = true;

            const nextPart = window.spPart + 1;

            $("sp-status").textContent =
                "⏳ AURA AI Generating Part " + nextPart + "...";

            const previous = $("sp-output").value;

            const previousContext = previous.slice(-12000);

            const prompt = `

You are a professional Indian feature film screenplay writer.

Create PART ${nextPart} OF ${TOTAL_PARTS} of a complete feature film screenplay.

MOVIE TITLE: ${title}

LANGUAGE: ${language}

FORMAT: ${format}

ORIGINAL STORY:
${story}

PREVIOUS SCREENPLAY CONTEXT:
${previousContext || "This is the beginning of the movie."}

IMPORTANT INSTRUCTIONS:

1. Write only PART ${nextPart}.
2. Maintain exact character names and identities.
3. Maintain continuity with previous scenes.
4. Do not repeat previous scenes.
5. Do not change the original story.
6. Write detailed cinematic scenes.
7. Include scene numbers.
8. Include INT / EXT, DAY / NIGHT.
9. Include detailed visual descriptions.
10. Include natural dialogues.
11. Include camera angles and movements.
12. Include background music and sound effects.
13. Include emotional expressions.
14. Maintain professional Indian movie screenplay format.
15. Write substantial scenes, not a short summary.
16. Connect naturally with the previous part.
17. Each part must advance the main story.

PART STRUCTURE:

PART 1: Introduction and Character Establishment.
PART 2: Story Development.
PART 3: Conflict Begins.
PART 4: Major Turning Point.
PART 5: Interval Block.
PART 6: Second Half Beginning.
PART 7: New Challenges.
PART 8: Major Revelation.
PART 9: Climax.
PART 10: Final Climax and Ending.

For PART 10, provide a satisfying cinematic conclusion.

Write entirely in ${language}.

`;

            try {

                const response = await fetch(API_URL, {

                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        message: prompt
                    })

                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.error || "AI Server Error"
                    );
                }

                const answer = data.response || data.result;

                if (!answer) {
                    throw new Error("Empty AI response.");
                }

                const screenplay =
                    typeof answer === "string"
                        ? answer
                        : JSON.stringify(answer, null, 2);

                $("sp-output").value +=
                    (previous ? "\n\n\n" : "") +
                    "========== PART " +
                    nextPart +
                    " ==========\n\n" +
                    screenplay;

                window.spPart = nextPart;

                saveProject();
                updateProgress();

                $("sp-status").textContent =
                    "✅ PART " + nextPart +
                    " Generated Successfully!";

            } catch (error) {

                $("sp-status").textContent =
                    "❌ Error: " + error.message;

            } finally {

                window.spBusy = false;

                $("sp-generate").disabled = false;
                $("sp-next").disabled = false;
                $("sp-all").disabled = false;
                $("sp-resume").disabled = false;

            }

        }

        // Start new screenplay

        $("sp-generate").onclick = async function () {

            if (!$("sp-story").value.trim()) {
                alert("Enter your movie story!");
                return;
            }

            if (window.spPart > 0 &&
                !confirm("Start a new screenplay?")) {
                return;
            }

            window.spPart = 0;
            $("sp-output").value = "";

            saveProject();
            updateProgress();

            await generatePart();

        };

        // Next part

        $("sp-next").onclick = generatePart;

        // Generate all parts

        $("sp-all").onclick = async function () {

            if (!$("sp-story").value.trim()) {
                alert("Enter your movie story!");
                return;
            }

            if (window.spPart === 0) {
                alert("First click START FULL SCREENPLAY.");
                return;
            }

            while (
                window.spPart < TOTAL_PARTS &&
                !window.spBusy
            ) {

                await generatePart();

                if (window.spPart === 0) break;

                if ($("sp-status").textContent.startsWith("❌")) {
                    break;
                }

            }

            if (window.spPart === TOTAL_PARTS) {

                $("sp-status").textContent =
                    "🎉 COMPLETE 10 PART SCREENPLAY READY!";

            }

        };

        // Resume

        $("sp-resume").onclick = async function () {

            const saved = localStorage.getItem(
                "aura_screenplay_project_v2"
            );

            if (!saved) {
                alert("No saved project found!");
                return;
            }

            if (window.spPart >= TOTAL_PARTS) {
                alert("Screenplay already completed!");
                return;
            }

            await generatePart();

        };

        // Manual Save

        $("sp-save").onclick = function () {

            if (!$("sp-output").value.trim()) {
                alert("No screenplay available!");
                return;
            }

            saveProject();

            alert("Screenplay Saved Successfully!");

        };

        // Download

        $("sp-download").onclick = function () {

            const output = $("sp-output").value;

            if (!output.trim()) {
                alert("Generate screenplay first!");
                return;
            }

            const blob = new Blob(
                [output],
                { type: "text/plain;charset=utf-8" }
            );

            const url = URL.createObjectURL(blob);

            const link = document.createElement("a");

            link.href = url;

            link.download =
                ($("sp-title").value || "AURA-SCREENPLAY")
                .replace(/[^a-z0-9_-]/gi, "_") +
                ".txt";

            link.click();

            setTimeout(() => URL.revokeObjectURL(url), 1000);

        };

        // Clear Project

        $("sp-clear").onclick = function () {

            if (!confirm("Delete this screenplay project?")) {
                return;
            }

            window.spPart = 0;

            $("sp-output").value = "";

            localStorage.removeItem(
                "aura_screenplay_project_v2"
            );

            updateProgress();

            $("sp-status").textContent =
                "Project cleared.";

        };

        // Automatic Save

        ["sp-title", "sp-story", "sp-language", "sp-format"]
            .forEach(id => {

                $(id).addEventListener("input", saveProject);
                $(id).addEventListener("change", saveProject);

            });

        $("sp-output").addEventListener(
            "input",
            saveProject
        );

        restoreProject();

    }

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            initScreenplay
        );

    } else {

        initScreenplay();

    }

})();
