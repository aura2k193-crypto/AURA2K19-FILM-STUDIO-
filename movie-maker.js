// ============================================
// AURA-2K19 3D CARTOON MOVIE MAKER V1
// ============================================

(function () {
    "use strict";

    const STYLE =
        "beautiful high quality 3D animated cartoon movie, " +
        "Pixar-inspired visual style, expressive characters, " +
        "cinematic lighting, detailed 3D environment, " +
        "professional animation film, 16:9";

    let scenes = [];
    let images = [];

    function createMoviePanel() {

        if (document.getElementById("aura-movie-maker")) return;

        const main = document.querySelector("main");
        if (!main) return;

        const panel = document.createElement("section");

        panel.id = "aura-movie-maker";
        panel.className = "panel";

        panel.innerHTML = `
            <div style="
                background:#17172a;
                color:white;
                padding:18px;
                border-radius:16px;
            ">

                <h2>🎬 AURA 3D CARTOON MOVIE MAKER</h2>

                <p>
                    Create your own 3D cartoon movie.
                </p>

                <label>Movie Title</label>

                <input
                    id="mm-title"
                    placeholder="Enter movie title"
                    style="width:100%;padding:12px;"
                >

                <br><br>

                <label>Your Movie Story</label>

                <textarea
                    id="mm-story"
                    rows="7"
                    placeholder="Enter your movie story..."
                    style="width:100%;padding:12px;"
                ></textarea>

                <br><br>

                <label>Movie Duration</label>

                <select id="mm-duration"
                    style="width:100%;padding:12px;">

                    <option value="60">1 Minute</option>
                    <option value="120">2 Minutes</option>
                    <option value="180">3 Minutes</option>
                    <option value="300" selected>5 Minutes</option>

                </select>

                <br><br>

                <button id="mm-load-story"
                    style="width:100%;padding:14px;">

                    📖 LOAD SAVED STORY

                </button>

                <br><br>

                <button id="mm-generate"
                    style="
                        width:100%;
                        padding:15px;
                        background:#7c3aed;
                        color:white;
                        border:0;
                        border-radius:10px;
                    ">

                    ✨ CREATE 3D MOVIE SCENES

                </button>

                <p id="mm-status"></p>

                <div id="mm-scenes"></div>

                <br>

                <button id="mm-preview"
                    style="width:100%;padding:14px;">

                    ▶ PREVIEW MOVIE

                </button>

                <br><br>

                <button id="mm-export"
                    style="
                        width:100%;
                        padding:15px;
                        background:#059669;
                        color:white;
                        border:0;
                        border-radius:10px;
                    ">

                    📥 EXPORT MOVIE VIDEO

                </button>

                <p style="font-size:12px;color:#bbb;">
                    Video export uses animated scene images.
                    Browser support determines the video format.
                </p>

                <video
                    id="mm-video"
                    controls
                    playsinline
                    style="width:100%;margin-top:15px;">
                </video>

            </div>
        `;

        main.appendChild(panel);

        document.getElementById("mm-load-story")
            .onclick = loadSavedStory;

        document.getElementById("mm-generate")
            .onclick = generateMovieScenes;

        document.getElementById("mm-preview")
            .onclick = previewMovie;

        document.getElementById("mm-export")
            .onclick = exportMovieVideo;

        loadSavedStory();
    }

    function loadSavedStory() {

        const title =
            localStorage.getItem("aura_movie_title") || "";

        const story =
            localStorage.getItem("aura_movie_story") || "";

        document.getElementById("mm-title").value = title;
        document.getElementById("mm-story").value = story;

        setStatus(
            story
                ? "Saved story loaded successfully!"
                : "Please enter your movie story."
        );
    }

    function setStatus(message) {

        const status = document.getElementById("mm-status");

        if (status) status.textContent = message;
    }

    async function generateMovieScenes() {

        const story =
            document.getElementById("mm-story").value.trim();

        if (!story) {
            alert("Please enter your movie story.");
            return;
        }

        scenes = story
            .split(/[.!?।\n]+/)
            .map(item => item.trim())
            .filter(item => item.length > 10);

        if (!scenes.length) {
            alert("Please enter a longer story.");
            return;
        }

        if (scenes.length > 30) {
            scenes = scenes.slice(0, 30);
        }

        images = new Array(scenes.length).fill(null);

        const container =
            document.getElementById("mm-scenes");

        container.innerHTML = "";

        for (let i = 0; i < scenes.length; i++) {

            const card = document.createElement("div");

            card.style.cssText =
                "padding:12px;margin:12px 0;" +
                "background:#252541;border-radius:12px;";

            const heading = document.createElement("h3");

            heading.textContent = "SCENE " + (i + 1);

            const description = document.createElement("p");

            description.textContent = scenes[i];

            const image = document.createElement("img");

            image.style.cssText =
                "width:100%;border-radius:10px;";

            image.alt = "3D Cartoon Scene " + (i + 1);

            const status = document.createElement("p");

            status.textContent = "Waiting for image...";

            card.appendChild(heading);
            card.appendChild(description);
            card.appendChild(image);
            card.appendChild(status);

            container.appendChild(card);

            generateSceneImage(
                i,
                image,
                status
            );
        }

        setStatus(
            scenes.length + " scenes created. Generating images..."
        );

        localStorage.setItem(
            "aura_movie_maker_scenes",
            JSON.stringify(scenes)
        );
    }

    async function generateSceneImage(index, image, status) {

        const prompt =
            STYLE + ", Scene description: " + scenes[index];

        const url =
            "https://image.pollinations.ai/prompt/" +
            encodeURIComponent(prompt) +
            "?width=1024&height=576&nologo=true";

        status.textContent = "Generating 3D scene image...";

        image.onload = function () {

            images[index] = image.src;

            status.textContent = "Image ready ✓";
        };

        image.onerror = function () {

            status.textContent =
                "Image generation failed. Please retry later.";
        };

        image.src = url;
    }

    function wait(ms) {

        return new Promise(resolve => setTimeout(resolve, ms));
    }

    function loadImage(url) {

        return new Promise((resolve, reject) => {

            const img = new Image();

            img.onload = () => resolve(img);

            img.onerror = reject;

            img.src = url;
        });
    }

    async function renderMovie(canvas, seconds) {

        const ctx = canvas.getContext("2d");

        const usableImages = images.filter(Boolean);

        if (!usableImages.length) {
            throw new Error("No scene images available.");
        }

        const sceneDuration = seconds / usableImages.length;

        const frameRate = 15;

        const frameDelay = 1000 / frameRate;

        const totalFrames = Math.ceil(seconds * frameRate);

        for (let frame = 0; frame < totalFrames; frame++) {

            const elapsed = frame / frameRate;

            const sceneIndex = Math.min(
                Math.floor(elapsed / sceneDuration),
                usableImages.length - 1
            );

            const localProgress =
                (elapsed % sceneDuration) / sceneDuration;

            const img = await loadImage(
                usableImages[sceneIndex]
            );

            const zoom = 1 + localProgress * 0.06;

            const width = canvas.width * zoom;
            const height = canvas.height * zoom;

            const x = (canvas.width - width) / 2;
            const y = (canvas.height - height) / 2;

            ctx.fillStyle = "#000";
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            ctx.drawImage(
                img,
                x,
                y,
                width,
                height
            );

            ctx.fillStyle = "rgba(0,0,0,0.55)";

            ctx.fillRect(
                0,
                canvas.height - 65,
                canvas.width,
                65
            );

            ctx.fillStyle = "white";

            ctx.font = "bold 26px Arial";

            ctx.fillText(
                "AURA-2K19 FILM STUDIO",
                25,
                canvas.height - 25
            );

            await wait(frameDelay);
        }
    }

    function previewMovie() {
    const video = document.getElementById("mm-video");

    const usableImages = images.filter(Boolean);

    if (!usableImages.length) {
        alert("First generate your movie scenes.");
        return;
    }

    let canvas = document.getElementById("mm-preview-canvas");

    if (!canvas) {
        canvas = document.createElement("canvas");
        canvas.id = "mm-preview-canvas";
        canvas.width = 1280;
        canvas.height = 720;

        canvas.style.width = "100%";
        canvas.style.borderRadius = "12px";
        canvas.style.marginTop = "15px";

        video.parentNode.insertBefore(canvas, video);
    }

    video.style.display = "none";

    const ctx = canvas.getContext("2d");

    let index = 0;
    let zoom = 1;
    let timer;

    function showScene() {
        const img = new Image();

        img.onload = function () {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            const scale = Math.max(
                canvas.width / img.width,
                canvas.height / img.height
            ) * zoom;

            const w = img.width * scale;
            const h = img.height * scale;

            ctx.drawImage(
                img,
                (canvas.width - w) / 2,
                (canvas.height - h) / 2,
                w,
                h
            );

            zoom += 0.01;

            if (zoom > 1.15) {
                zoom = 1;
            }
        };

        img.src = usableImages[index];

        index = (index + 1) % usableImages.length;
    }

    clearInterval(timer);

    showScene();

    timer = setInterval(showScene, 3000);

    setStatus("Movie preview playing ✓");
    }

        const usableImages = images.filter(Boolean);

        let index = 0;

        video.poster = usableImages[0];

        video.style.display = "block";

        setStatus(
            "Scene preview ready. Images will be shown one by one."
        );

        const showNext = async () => {

            if (index >= usableImages.length) {
                index = 0;
            }

            video.poster = usableImages[index];

            index++;

            await wait(3000);

            if (index < usableImages.length) {
                showNext();
            }
        };

        showNext();
    }

    async function exportMovieVideo() {

        const seconds = Number(
            document.getElementById("mm-duration").value
        );

        if (!images.some(Boolean)) {
            alert("Please generate scene images first.");
            return;
        }

        const canvas = document.createElement("canvas");

        canvas.width = 1280;
        canvas.height = 720;

        if (!canvas.captureStream || !window.MediaRecorder) {
            alert(
                "Video recording is not supported in this browser."
            );
            return;
        }

        const stream = canvas.captureStream(15);

        const mimeType =
            MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
                ? "video/webm;codecs=vp9"
                : "video/webm";

        const recorder = new MediaRecorder(
            stream,
            { mimeType }
        );

        const chunks = [];

        recorder.ondataavailable = event => {

            if (event.data.size > 0) {
                chunks.push(event.data);
            }
        };

        recorder.onstop = function () {

            const blob = new Blob(chunks, {
                type: mimeType
            });

            const url = URL.createObjectURL(blob);

            const link = document.createElement("a");

            link.href = url;

            link.download = "AURA-3D-CARTOON-MOVIE.webm";

            link.click();

            document.getElementById("mm-video").src = url;

            setStatus("Movie video exported successfully!");
        };

        try {

            setStatus(
                "Recording movie. Please keep this page open..."
            );

            recorder.start();

            await renderMovie(canvas, seconds);

            recorder.stop();

        } catch (error) {

            if (recorder.state !== "inactive") {
                recorder.stop();
            }

            console.error(error);

            setStatus("Video export failed: " + error.message);
        }
    }

    function init() {

        createMoviePanel();

        const navigation =
            document.querySelector(".navigation");

        if (!navigation) return;

        if (document.getElementById("movie-maker-tab")) return;

        const button = document.createElement("button");

        button.id = "movie-maker-tab";

        button.className = "tab";

        button.textContent = "🎥 3D Movie Maker";

        button.onclick = function () {

            if (typeof window.showPanel === "function") {
                window.showPanel("aura-movie-maker");
            } else {
                document.querySelectorAll(".panel")
                    .forEach(p => p.classList.remove("active"));

                document.getElementById("aura-movie-maker")
                    .classList.add("active");
            }

            document.querySelectorAll(".tab")
                .forEach(t => t.classList.remove("active"));

            button.classList.add("active");
        };

        navigation.appendChild(button);
    }

    if (document.readyState === "loading") {

        document.addEventListener("DOMContentLoaded", init);

    } else {

        init();
    }

})();
