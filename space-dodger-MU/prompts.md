# Space Dodger — Prompts y entrega

Documentación del ejercicio: enunciado original, implementación y posibles extensiones.

---

## Prompt original (inglés)

Act as a senior front-end game developer and software architect.

I need you to build a complete browser video game for a class exercise using only:

- HTML  
- CSS  
- Vanilla JavaScript  

Do not use:

- frameworks  
- libraries  
- bundlers  
- external assets  
- external image URLs  
- modules or imports  

The game must work by simply opening `index.html` in a modern browser.

### Game concept

Create a polished arcade game called **Space Dodger**.

The player controls a small spaceship located near the bottom of the screen.  
The spaceship can move left and right using the keyboard arrow keys.  
Asteroids fall from the top of the screen.  
The goal is to survive as long as possible without colliding with any asteroid.

### Technical approach

Use an HTML5 canvas for the gameplay area.  
Use regular HTML for the surrounding UI:

- title  
- instructions  
- score  
- best score  
- start screen  
- game over screen  
- restart button  

### Required features

1. **Start screen overlay** with:
   - game title  
   - short instructions  
   - start button  

2. **Main gameplay**:
   - smooth left/right movement  
   - player constrained inside canvas bounds  
   - falling asteroids spawning at random x positions  
   - asteroids removed when leaving screen  
   - collision detection between player and asteroids  
   - score increases over time  
   - difficulty gradually increases over time by increasing fall speed and/or spawn rate  

3. **Game over screen**:
   - final score  
   - best score  
   - restart button  

4. **Persistence**:
   - store best score in `localStorage`  

5. **Visual quality**:
   - modern arcade sci-fi aesthetic  
   - dark space background  
   - glowing UI  
   - clean layout centered on the page  
   - responsive enough for desktop and laptop screens  

### Important visual constraints

- Do not use external images  
- Draw the spaceship and asteroids directly in canvas  
- Add a simple animated starfield background inside the canvas if possible  
- Use a clean HUD showing score and best score  
- Use accessible, readable text and buttons  

### Code structure

Create exactly these files:

- `index.html`  
- `style.css`  
- `script.js`  

### HTML requirements

- main container  
- title and short subtitle/instructions  
- HUD section  
- canvas element  
- start overlay  
- game over overlay  
- link to CSS and JS  

### CSS requirements

- modern centered layout  
- attractive game card/container  
- styled buttons  
- overlay styling  
- responsive spacing  
- polished arcade aesthetic  

### JavaScript architecture requirements

Organize the code with clear sections and comments:

- DOM references  
- constants/config  
- game state  
- input handling  
- initialization  
- `startGame()`  
- `restartGame()`  
- `updatePlayer()`  
- `spawnAsteroid()`  
- `updateAsteroids()`  
- `checkCollisions()`  
- `updateDifficulty()`  
- `render()`  
- `gameLoop()`  
- save/load best score  

Use a simple and maintainable architecture.  
Prefer readable functions over overengineering.  
Do not use classes unless really necessary.

### Game states

Use explicit states such as:

- `MENU`  
- `PLAYING`  
- `PAUSED` (optional)  
- `GAME_OVER`  

### Controls

- **ArrowLeft**: move left  
- **ArrowRight**: move right  

Optional:

- **P** to pause/resume  

### Output format

Return the full code for each file separately, clearly labeled:

1. `index.html`  
2. `style.css`  
3. `script.js`  

After that, also provide a `prompts.md` draft containing:

- the prompt used  
- a short development summary  
- possible improvements  

---

## Resumen del desarrollo

| Área | Implementación |
|------|----------------|
| **HTML** | Contenedor principal, título e instrucciones, HUD (puntuación y mejor marca), canvas y overlays de inicio y game over con botones accesibles. |
| **CSS** | Layout centrado, tarjeta de juego, acentos tipo glow, botones con estados hover/focus, overlays sobre el canvas; canvas escalable con CSS para escritorio y portátil. |
| **JavaScript** | Un IIFE sin imports; bucle con `requestAnimationFrame` y delta time; starfield animado; nave y asteroides dibujados en canvas; colisión por distancia; dificultad según tiempo de supervivencia; pausa con **P**; récord en `localStorage`. |

En línea con el enunciado: **Space Dodger**, controles **←** / **→**, asteroides aleatorios, puntuación por tiempo, dificultad progresiva, pantallas de inicio y fin, HUD y persistencia del mejor resultado, sin assets externos.

---

## Posibles mejoras

- **Sonido**: efectos sintéticos con Web Audio API (sin archivos externos).  
- **Vidas o escudos**: una segunda oportunidad antes del game over.  
- **Variedad**: tipos de asteroides o power-ups (ralentización, invulnerabilidad breve).  
- **Récords**: tabla local con varias marcas o modo diario.  
- **Pantalla alta DPI**: ajuste con `devicePixelRatio` para un canvas más nítido.  
- **Móvil**: controles táctiles si el ejercicio lo permite.
