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
const detectedParts = [
    ...$("sp-output").value.matchAll(
        /={2,}\s*PART\s+(\d+)\s*={2,}/gi
    )
].map(match => Number(match[1]));

if (detectedParts.length > 0) {
    window.spPart = Math.max(...detectedParts);
}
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

You are AURA AI, a world-class Indian feature film director and professional screenplay writer.

Your task is to create a complete, professional, cinematic feature film screenplay.

MOVIE TITLE: ${title}

LANGUAGE: ${language}

FORMAT: ${format}

ORIGINAL STORY:
${story}

PREVIOUS SCREENPLAY CONTEXT:
${previousContext || "This is the beginning of the movie."}

SCREENPLAY REQUIREMENTS:

1. Create a complete feature film screenplay in 10 connected parts.

2. Target a total screenplay length of 100-150 pages.
   This is a length target, not a guaranteed page count.

3. Create approximately 50-70 cinematic scenes across all 10 parts.

4. Each part should contain approximately 5-7 detailed scenes.

5. Every scene must contain:
   - Scene number.
   - INT or EXT.
   - Location.
   - DAY or NIGHT.
   - Detailed visual description.
   - Character actions.
   - Natural dialogues.
   - Emotional expressions.
   - Camera angles and movements.
   - Background music.
   - Sound effects.

6. Write detailed dialogues, not short summaries.

7. Maintain consistent character names,
   appearances, personalities and relationships.

8. Maintain continuity between every scene and part.

9. SCENE NUMBER CONTINUITY RULE:
   - Read the previous screenplay context carefully.
   - Identify the last scene number already generated.
   - Start the next scene with the immediately following number.
   - Never restart scene numbering from 1 or 5.
   - Never reuse an existing scene number.
   - Keep scene numbers sequential throughout all 10 parts.
   - If PART 2 ended at SCENE 12, PART 3 must begin at SCENE 13.

10. Do not repeat previously generated scenes.

11. Do not change the original story without a valid narrative reason.

10. Do not change the original story without a valid narrative reason.

11. Use professional Indian cinema screenplay formatting.

12. Create memorable hero introductions,
    emotional moments and powerful confrontations.

13. Build suspense and audience engagement gradually.

14. Include a powerful INTERVAL BLOCK in PART 5.

15. Develop unexpected but logical revelations in PART 8.

16. Create an emotionally powerful and cinematic climax
    in PARTS 9 and 10.

17. PART 10 must provide a satisfying movie ending.

PART STRUCTURE:

PART 1: Opening and Character Introduction.
PART 2: World Building and Story Development.
PART 3: Conflict and Rising Tension.
PART 4: Major Conflict and Turning Point.
PART 5: Powerful Interval Block.
PART 6: Second Half and New Challenges.
PART 7: Emotional Development and Conflict.
PART 8: Major Revelation and Twist.
PART 9: Climax Begins.
PART 10: Grand Climax and Final Ending.

IMPORTANT:

- Generate ONLY PART ${nextPart} OF 10.
- Continue naturally from previous screenplay context.
- Never restart the movie.
- Never summarize the screenplay.
- Write substantial cinematic content.
- Prioritize storytelling quality and continuity.
- Do not introduce unnecessary characters.
- Write entirely in ${language}.
- If the language is Tamil, use natural, fluent,
  grammatically correct Tamil script.
- Never mix Chinese, Japanese or unrelated foreign characters.
- Never generate random repeated words or meaningless sentences.
- Use natural Tamil film dialogues suitable for the characters.
- Avoid machine-translated or broken Tamil sentences.
- Use English only for standard screenplay technical terms
  such as INT, EXT, DAY, NIGHT and CAMERA.
- Before finishing, silently check the entire output
  for language consistency, repeated words and dialogue quality.

Your output must look like a professional theatrical feature film screenplay.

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
        (data.error || "AI Server Error") +
        " | Details: " +
        (data.details || "No details") +
        " | Finish: " +
        (data.finishReason || "Unknown")
    );
                }

                const answer = data.response || data.result;

                if (!answer) {
    console.error("AURA AI Empty Response:", data);
    console.error("HTTP Status:", response.status);

    throw new Error(
        "AI response format issue: " +
        JSON.stringify(data).slice(0, 1000)
    );
                }

                const screenplay =
    typeof answer === "string"
        ? answer
        : JSON.stringify(answer, null, 2);

// AURA SCREENPLAY QUALITY CHECK
const cleanText = screenplay.trim();

if (cleanText.length < 500) {
    throw new Error(
        "Screenplay too short. Please generate this part again."
    );
}

const repeatedWords = cleanText.match(/(\b\w+\b)(?:\s+\1){5,}/gi);

if (repeatedWords) {
    throw new Error(
        "Quality check failed: Repeated words detected. Please retry."
    );
}

if (/那个|的的的|Chennai\s+Chennai\s+Chennai/i.test(cleanText)) {
    throw new Error(
        "Quality check failed: Mixed language or corrupted text detected."
    );
}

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
    ["\uFEFF", output],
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
