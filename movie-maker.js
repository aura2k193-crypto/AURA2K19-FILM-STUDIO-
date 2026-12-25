// ============================================
// AURA-2K19 3D CARTOON MOVIE MAKER V2
// 8 SCENES - SEQUENTIAL IMAGE GENERATION
// PREVIEW + VIDEO EXPORT
// ============================================

(function () {
    "use strict";

    const STYLE =
        "high quality 3D animated cartoon movie, " +
        "Pixar-inspired visual style, expressive characters, " +
        "cinematic lighting, detailed 3D environment, " +
        "professional animation film, 16:9";

    const MAX_SCENES = 8;
    const IMAGE_DELAY = 45000;

    let scenes = [];
    let images = [];
    let previewTimer = null;
    let generating = false;

    function wait(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    function setStatus(message) {
        const el = document.getElementById("mm-status");
        if (el) el.textContent = message;
    }

    function loadImage(url) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = () => reject(
                new Error("Image loading failed")
            );
            img.src = url;
        });
    }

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

            <p>Create your own 3D cartoon movie.</p>

            <label>Movie Title</label>

            <input id="mm-title"
                placeholder="Enter movie title"
                style="width:100%;padding:12px;">

            <br><br>

            <label>Your Movie Story</label>

            <textarea id="mm-story"
                rows="8"
                placeholder="Enter your movie story..."
                style="width:100%;padding:12px;"></textarea>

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

            <button id="mm-stop"
                style="width:100%;padding:12px;">
                ⏹ STOP PREVIEW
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

            <video id="mm-video"
                controls
                playsinline
                style="width:100%;margin-top:15px;">
            </video>

        </div>`;

        main.appendChild(panel);

        document.getElementById("mm-load-story")
            .onclick = loadSavedStory;

        document.getElementById("mm-generate")
            .onclick = generateMovieScenes;

        document.getElementById("mm-preview")
            .onclick = previewMovie;

        document.getElementById("mm-stop")
            .onclick = stopPreview;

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

    async function generateMovieScenes() {

        if (generating) {
            alert("Scene generation is already running.");
            return;
        }

        const story =
            document.getElementById("mm-story").value.trim();

        if (!story) {
            alert("Please enter your movie story.");
            return;
        }

        scenes = story
            .split(/[.!?।\n]+/)
            .map(s => s.trim())
            .filter(s => s.length > 10)
            .slice(0, MAX_SCENES);

        if (!scenes.length) {
            alert("Please enter a longer story.");
            return;
        }

        generating = true;
        images = new Array(scenes.length).fill(null);

        stopPreview();

        const container =
            document.getElementById("mm-scenes");

        container.innerHTML = "";

        const cards = [];

        scenes.forEach((scene, i) => {

            const card = document.createElement("div");

            card.style.cssText =
                "padding:12px;margin:12px 0;" +
                "background:#252541;border-radius:12px;";

            const heading = document.createElement("h3");
            heading.textContent = "SCENE " + (i + 1);

            const description = document.createElement("p");
            description.textContent = scene;

            const image = document.createElement("img");

            image.style.cssText =
                "width:100%;border-radius:10px;";

            image.alt = "3D Cartoon Scene " + (i + 1);

            const status = document.createElement("p");
            status.textContent = "Waiting...";

            card.append(heading, description, image, status);
            container.appendChild(card);

            cards.push({ image, status });
        });

        localStorage.setItem(
            "aura_movie_maker_scenes",
            JSON.stringify(scenes)
        );

        try {

            for (let i = 0; i < scenes.length; i++) {

                const item = cards[i];

                item.status.textContent =
                    "Generating Scene " + (i + 1) + "...";

                setStatus(
                    "Generating Scene " + (i + 1) +
                    " of " + scenes.length
                );

                await generateSceneImage(
                    i,
                    item.image,
                    item.status
                );

                if (i < scenes.length - 1) {
                    setStatus(
                        "Scene " + (i + 1) +
                        " finished. Waiting 45 seconds..."
                    );

                    await wait(IMAGE_DELAY);
                }
            }

            const ready = images.filter(Boolean).length;

            setStatus(
                "Generation finished! " +
                ready + " / " + scenes.length +
                " images ready."
            );

        } finally {
            generating = false;
        }
    }

    async function generateSceneImage(index, image, status) {

        const prompt =
            STYLE + ", " +
            "Scene " + (index + 1) + ": " +
            scenes[index] +
            ", consistent cartoon movie characters, " +
            "beautiful composition, no text";

        const url =
            "https://image.pollinations.ai/prompt/" +
            encodeURIComponent(prompt) +
            "?width=1024&height=576&nologo=true";

        status.textContent = "Requesting image...";

        await new Promise(resolve => {

            let finished = false;

            const timeout = setTimeout(() => {
                finish(false);
            }, 90000);

            function finish(success) {

                if (finished) return;

                finished = true;
                clearTimeout(timeout);

                if (!success) {
                    status.textContent =
                        "Image unavailable. Skipped.";
                }

                resolve();
            }

            image.onload = function () {
                images[index] = image.src;
                status.textContent = "Image ready ✓";
                finish(true);
            };

            image.onerror = function () {
                finish(false);
            };

            image.src = url;
        });
    }

    async function previewMovie() {

        const usableImages = images.filter(Boolean);

        if (!usableImages.length) {
            alert("Please generate scene images first.");
            return;
        }

        stopPreview();

        const video =
            document.getElementById("mm-video");

        video.style.display = "none";

        let canvas =
            document.getElementById("mm-preview-canvas");

        if (!canvas) {

            canvas = document.createElement("canvas");

            canvas.id = "mm-preview-canvas";
            canvas.width = 1280;
            canvas.height = 720;

            canvas.style.cssText =
                "width:100%;margin-top:15px;" +
                "border-radius:12px;";

            video.parentNode.insertBefore(canvas, video);
        }

        const ctx = canvas.getContext("2d");

        setStatus("Loading preview images...");

        try {

            const loaded = await Promise.all(
                usableImages.map(loadImage)
            );

            let start = Date.now();

            previewTimer = setInterval(() => {

                const elapsed =
                    (Date.now() - start) / 1000;

                const index =
                    Math.floor(elapsed / 4) % loaded.length;

                const progress =
                    (elapsed % 4) / 4;

                const img = loaded[index];

                const zoom = 1 + progress * 0.08;

                const w = canvas.width * zoom;
                const h = canvas.height * zoom;

                ctx.fillStyle = "#000";
                ctx.fillRect(0, 0, canvas.width, canvas.height);

                ctx.drawImage(
                    img,
                    (canvas.width - w) / 2,
                    (canvas.height - h) / 2,
                    w,
                    h
                );

                ctx.fillStyle = "white";
                ctx.font = "bold 25px Arial";

                ctx.fillText(
                    "AURA-2K19 FILM STUDIO",
                    25,
                    canvas.height - 25
                );

            }, 50);

            setStatus("Movie preview playing ✓");

        } catch (error) {
            setStatus("Preview failed: " + error.message);
        }
    }

    function stopPreview() {

        if (previewTimer) {
            clearInterval(previewTimer);
            previewTimer = null;
        }

        setStatus("Preview stopped.");
    }

   async function exportMovieVideo() {

    const btn = document.getElementById("mm-export");

    try {

        const seconds = Number(
            document.getElementById("mm-duration").value
        );

        const usableImages = images.filter(Boolean);

        if (!usableImages.length) {
            alert("Please generate scene images first.");
            return;
        }

        if (!window.MediaRecorder) {
            alert("Your browser does not support video recording.");
            return;
        }

        const canvas = document.createElement("canvas");
        canvas.width = 1280;
        canvas.height = 720;

        const ctx = canvas.getContext("2d");

        const loaded = await Promise.all(
            usableImages.map(loadImage)
        );

        let stream;

        try {
            stream = canvas.captureStream(15);
        } catch (error) {
            alert("Canvas recording error: " + error.message);
            return;
        }

        let mimeType = "video/webm;codecs=vp8";

        if (!MediaRecorder.isTypeSupported(mimeType)) {
            mimeType = "video/webm";
        }

        const recorder = new MediaRecorder(stream, {
            mimeType: mimeType
        });

        const chunks = [];

        recorder.ondataavailable = function(event) {
            if (event.data.size > 0) {
                chunks.push(event.data);
            }
        };

        recorder.onerror = function(event) {
            setStatus("Recording error!");
            alert("Recording error occurred.");
        };

        recorder.onstop = function() {

            const blob = new Blob(chunks, {
                type: "video/webm"
            });

            if (!blob.size) {
                alert("Video file is empty. Please try again.");
                return;
            }

            const url = URL.createObjectURL(blob);

            const video = document.getElementById("mm-video");

            video.src = url;
            video.controls = true;
            video.style.display = "block";

            const link = document.createElement("a");

            link.href = url;
            link.download = "AURA-2K19-MOVIE.webm";
            link.textContent = "⬇ DOWNLOAD YOUR MOVIE";
            link.style.display = "block";
            link.style.padding = "15px";
            link.style.margin = "15px";
            link.style.background = "#00aa66";
            link.style.color = "white";
            link.style.textAlign = "center";

            document.getElementById("mm-video").after(link);

            setStatus("Video ready! Tap DOWNLOAD YOUR MOVIE.");

            stream.getTracks().forEach(track => track.stop());
        };

        recorder.start(1000);

        const frameRate = 15;
        const totalFrames = seconds * frameRate;

        for (let frame = 0; frame < totalFrames; frame++) {

            const elapsed = frame / frameRate;

            const sceneDuration = seconds / loaded.length;

            const index = Math.min(
                Math.floor(elapsed / sceneDuration),
                loaded.length - 1
            );

            const progress =
                (elapsed % sceneDuration) / sceneDuration;

            const img = loaded[index];

            const zoom = 1 + progress * 0.06;

            const w = canvas.width * zoom;
            const h = canvas.height * zoom;

            ctx.fillStyle = "#000";
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            ctx.drawImage(
                img,
                (canvas.width - w) / 2,
                (canvas.height - h) / 2,
                w,
                h
            );

            ctx.fillStyle = "rgba(0,0,0,0.5)";
            ctx.fillRect(0, 655, 1280, 65);

            ctx.fillStyle = "white";
            ctx.font = "bold 26px Arial";

            ctx.fillText(
                "AURA-2K19 FILM STUDIO",
                25,
                695
            );

            setStatus(
                "Recording: " +
                Math.round(frame / totalFrames * 100) +
                "%"
            );

            await wait(1000 / frameRate);
        }

        recorder.stop();

    } catch (error) {

        console.error(error);

        alert("Export failed: " + error.message);

        setStatus("Export failed!");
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
