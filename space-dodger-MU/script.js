/**
 * Space Dodger — vanilla JS, sin módulos ni dependencias.
 */

(function () {
    "use strict";

    // --- DOM references ---
    const canvas = document.getElementById("game");
    const scoreEl = document.getElementById("score");
    const bestScoreEl = document.getElementById("bestScore");
    const overlayStart = document.getElementById("overlayStart");
    const overlayGameOver = document.getElementById("overlayGameOver");
    const btnStart = document.getElementById("btnStart");
    const btnRestart = document.getElementById("btnRestart");
    const finalScoreEl = document.getElementById("finalScore");
    const overlayBestEl = document.getElementById("overlayBest");

    if (!canvas || !scoreEl || !bestScoreEl || !overlayStart || !overlayGameOver || !btnStart || !btnRestart || !finalScoreEl || !overlayBestEl) {
        return;
    }

    const ctx = canvas.getContext("2d");

    // --- constants / config ---
    const STATE = {
        MENU: "MENU",
        PLAYING: "PLAYING",
        PAUSED: "PAUSED",
        GAME_OVER: "GAME_OVER"
    };

    const STORAGE_KEY = "spaceDodgerBest";
    const STAR_COUNT = 90;

    const PLAYER = {
        width: 36,
        height: 22,
        bottomMargin: 24,
        baseSpeed: 320,
        hitRadius: 16
    };

    const ASTEROID = {
        minR: 10,
        maxR: 22,
        spawnBaseInterval: 1.1,
        spawnMinInterval: 0.35
    };

    const DIFFICULTY = {
        fallSpeedBase: 110,
        fallSpeedMax: 340,
        scorePerSecond: 12
    };

    // --- game state ---
    let gameState = STATE.MENU;
    let lastTime = 0;
    let survivalTime = 0;
    let score = 0;
    let bestScore = 0;

    let playerX = 0;

    /** @type {{ x: number, y: number, r: number, vy: number, rot: number, vr: number }[]} */
    let asteroids = [];

    let spawnTimer = 0;
    let spawnInterval = ASTEROID.spawnBaseInterval;
    let fallSpeed = DIFFICULTY.fallSpeedBase;

    /** @type {{ x: number, y: number, s: number, v: number }[]} */
    let stars = [];

    const keys = {
        ArrowLeft: false,
        ArrowRight: false
    };

    // --- input handling ---
    function onKeyDown(e) {
        if (e.code === "ArrowLeft" || e.code === "ArrowRight") {
            e.preventDefault();
            keys[e.code] = true;
        }
        if (e.code === "KeyP" && gameState === STATE.PLAYING) {
            e.preventDefault();
            gameState = STATE.PAUSED;
        } else if (e.code === "KeyP" && gameState === STATE.PAUSED) {
            e.preventDefault();
            gameState = STATE.PLAYING;
            lastTime = performance.now();
        }
    }

    function onKeyUp(e) {
        if (e.code === "ArrowLeft" || e.code === "ArrowRight") {
            e.preventDefault();
            keys[e.code] = false;
        }
    }

    // --- save / load best score ---
    function loadBestScore() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            const n = raw !== null ? parseInt(raw, 10) : 0;
            bestScore = Number.isFinite(n) && n >= 0 ? n : 0;
        } catch {
            bestScore = 0;
        }
        bestScoreEl.textContent = String(bestScore);
    }

    function saveBestScore() {
        try {
            localStorage.setItem(STORAGE_KEY, String(bestScore));
        } catch {
            /* ignore */
        }
    }

    function syncHudScore() {
        scoreEl.textContent = String(Math.floor(score));
        bestScoreEl.textContent = String(bestScore);
    }

    // --- starfield ---
    function initStars() {
        stars = [];
        for (let i = 0; i < STAR_COUNT; i++) {
            stars.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                s: Math.random() * 1.8 + 0.4,
                v: 20 + Math.random() * 80
            });
        }
    }

    function updateStars(dt) {
        for (let i = 0; i < stars.length; i++) {
            const st = stars[i];
            st.y += st.v * dt;
            if (st.y > canvas.height) {
                st.y = 0;
                st.x = Math.random() * canvas.width;
            }
        }
    }

    function drawStars() {
        ctx.fillStyle = "#ffffff";
        for (let i = 0; i < stars.length; i++) {
            const st = stars[i];
            const a = 0.25 + (st.s / 2.2) * 0.65;
            ctx.globalAlpha = a;
            ctx.beginPath();
            ctx.arc(st.x, st.y, st.s * 0.45, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalAlpha = 1;
    }

    // --- difficulty ---
    function updateDifficulty(dt) {
        const t = survivalTime;
        const ramp = Math.min(1, t / 120);
        fallSpeed = DIFFICULTY.fallSpeedBase + ramp * (DIFFICULTY.fallSpeedMax - DIFFICULTY.fallSpeedBase);
        spawnInterval = Math.max(
            ASTEROID.spawnMinInterval,
            ASTEROID.spawnBaseInterval - t * 0.008
        );
    }

    // --- player ---
    function resetPlayer() {
        playerX = canvas.width / 2;
    }

    function getPlayerY() {
        return canvas.height - PLAYER.bottomMargin - PLAYER.height / 2;
    }

    function updatePlayer(dt) {
        const y = getPlayerY();
        let vx = 0;
        if (keys.ArrowLeft) vx -= 1;
        if (keys.ArrowRight) vx += 1;
        if (vx !== 0) {
            const sp = PLAYER.baseSpeed * (gameState === STATE.PLAYING ? 1 : 0);
            playerX += vx * sp * dt;
        }
        const half = PLAYER.width / 2;
        playerX = Math.max(half + 4, Math.min(canvas.width - half - 4, playerX));
        return { x: playerX, y: y };
    }

    function drawPlayer(cx, cy) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.shadowColor = "rgba(100, 220, 255, 0.9)";
        ctx.shadowBlur = 12;
        ctx.strokeStyle = "#7ef0ff";
        ctx.fillStyle = "rgba(30, 80, 120, 0.95)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -PLAYER.height / 2);
        ctx.lineTo(PLAYER.width / 2, PLAYER.height / 2);
        ctx.lineTo(0, PLAYER.height / 2 - 4);
        ctx.lineTo(-PLAYER.width / 2, PLAYER.height / 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "rgba(180, 240, 255, 0.9)";
        ctx.beginPath();
        ctx.arc(0, PLAYER.height / 2 - 6, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    // --- asteroids ---
    function spawnAsteroid() {
        const r = ASTEROID.minR + Math.random() * (ASTEROID.maxR - ASTEROID.minR);
        const x = r + 8 + Math.random() * (canvas.width - 2 * r - 16);
        asteroids.push({
            x: x,
            y: -r - 4,
            r: r,
            vy: fallSpeed * (0.85 + Math.random() * 0.35),
            rot: Math.random() * Math.PI * 2,
            vr: (Math.random() - 0.5) * 2.5
        });
    }

    function updateAsteroids(dt) {
        for (let i = asteroids.length - 1; i >= 0; i--) {
            const a = asteroids[i];
            a.y += a.vy * dt;
            a.rot += a.vr * dt;
            if (a.y - a.r > canvas.height + 8) {
                asteroids.splice(i, 1);
            }
        }
    }

    function drawAsteroids() {
        for (let i = 0; i < asteroids.length; i++) {
            const a = asteroids[i];
            ctx.save();
            ctx.translate(a.x, a.y);
            ctx.rotate(a.rot);
            const grd = ctx.createRadialGradient(-a.r * 0.3, -a.r * 0.3, 2, 0, 0, a.r);
            grd.addColorStop(0, "#9aa0b8");
            grd.addColorStop(0.5, "#4a5068");
            grd.addColorStop(1, "#252830");
            ctx.fillStyle = grd;
            ctx.strokeStyle = "rgba(200, 210, 230, 0.35)";
            ctx.lineWidth = 2;
            ctx.beginPath();
            const sides = 7;
            for (let s = 0; s <= sides; s++) {
                const ang = (s / sides) * Math.PI * 2;
                const wobble = 0.88 + (s % 3) * 0.04;
                const px = Math.cos(ang) * a.r * wobble;
                const py = Math.sin(ang) * a.r * wobble;
                if (s === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.restore();
        }
    }

    // --- collisions ---
    function checkCollisions(playerPos) {
        const px = playerPos.x;
        const py = playerPos.y;
        for (let i = 0; i < asteroids.length; i++) {
            const a = asteroids[i];
            const dx = px - a.x;
            const dy = py - a.y;
            const dist = Math.hypot(dx, dy);
            if (dist < PLAYER.hitRadius + a.r * 0.92) {
                return true;
            }
        }
        return false;
    }

    // --- render ---
    function renderBackground() {
        const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
        g.addColorStop(0, "#0a0e1a");
        g.addColorStop(0.5, "#080c14");
        g.addColorStop(1, "#04060c");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        drawStars();
    }

    function render() {
        renderBackground();
        if (gameState === STATE.PLAYING || gameState === STATE.PAUSED || gameState === STATE.GAME_OVER) {
            const py = getPlayerY();
            drawPlayer(playerX, py);
            drawAsteroids();
            if (gameState === STATE.PAUSED) {
                ctx.save();
                ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                ctx.fillStyle = "#5ee0ff";
                ctx.font = "600 22px system-ui, sans-serif";
                ctx.textAlign = "center";
                ctx.textBaseline = "middle";
                ctx.shadowColor = "rgba(94, 224, 255, 0.8)";
                ctx.shadowBlur = 16;
                ctx.fillText("PAUSA — Pulsa P para continuar", canvas.width / 2, canvas.height / 2);
                ctx.restore();
            }
        }
    }

    // --- game flow ---
    function startGame() {
        gameState = STATE.PLAYING;
        overlayStart.classList.add("hidden");
        overlayGameOver.classList.add("hidden");
        overlayGameOver.setAttribute("hidden", "hidden");
        survivalTime = 0;
        score = 0;
        asteroids = [];
        spawnTimer = 0.5;
        fallSpeed = DIFFICULTY.fallSpeedBase;
        spawnInterval = ASTEROID.spawnBaseInterval;
        resetPlayer();
        keys.ArrowLeft = false;
        keys.ArrowRight = false;
        lastTime = performance.now();
        syncHudScore();
    }

    function endGame() {
        gameState = STATE.GAME_OVER;
        const final = Math.floor(score);
        finalScoreEl.textContent = String(final);
        overlayBestEl.textContent = String(bestScore);
        if (final > bestScore) {
            bestScore = final;
            saveBestScore();
            overlayBestEl.textContent = String(bestScore);
        }
        bestScoreEl.textContent = String(bestScore);
        overlayGameOver.classList.remove("hidden");
        overlayGameOver.removeAttribute("hidden");
    }

    function restartGame() {
        startGame();
    }

    function gameLoop(now) {
        const dt = Math.min(0.05, (now - lastTime) / 1000 || 0);
        lastTime = now;

        updateStars(dt);

        if (gameState === STATE.PLAYING) {
            survivalTime += dt;
            score += DIFFICULTY.scorePerSecond * dt;
            updateDifficulty(dt);

            const p = updatePlayer(dt);
            spawnTimer -= dt;
            if (spawnTimer <= 0) {
                spawnAsteroid();
                spawnTimer = spawnInterval * (0.75 + Math.random() * 0.5);
            }
            updateAsteroids(dt);
            if (checkCollisions(p)) {
                endGame();
            }
            syncHudScore();
        }

        render();
        requestAnimationFrame(gameLoop);
    }

    // --- initialization ---
    function init() {
        loadBestScore();
        initStars();
        resetPlayer();
        lastTime = performance.now();
        window.addEventListener("keydown", onKeyDown);
        window.addEventListener("keyup", onKeyUp);
        btnStart.addEventListener("click", startGame);
        btnRestart.addEventListener("click", restartGame);
        requestAnimationFrame(gameLoop);
    }

    init();
})();
