/* ==========================================================================
   LÓGICA INTERACTIVA - PÁGINA DE CUMPLEAÑOS PARA DESIRE 🌻
   Desarrollado por Stiven
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // --- ELEMENTOS DEL DOM ---
    const loader = document.getElementById('loader');
    const canvas = document.getElementById('mainCanvas');
    const ctx = canvas.getContext('2d');
    const skyBg = document.getElementById('skyBackground');
    const bgMusic = document.getElementById('bgMusic');
    
    // Botones e Interfaz
    const startBtn = document.getElementById('startBtn');
    const musicControls = document.getElementById('musicControls');
    const toggleMusicBtn = document.getElementById('toggleMusicBtn');
    const muteMusicBtn = document.getElementById('muteMusicBtn');
    const musicPlayIcon = document.getElementById('musicPlayIcon');
    const musicMuteIcon = document.getElementById('musicMuteIcon');
    const replayBtn = document.getElementById('replayBtn');
    
    // Pantallas y Tarjetas
    const welcomeScreen = document.getElementById('welcomeScreen');
    const contentOverlay = document.getElementById('contentOverlay');
    const letterCard = document.getElementById('letterCard');
    const memoryCard = document.getElementById('memoryCard');
    const finalCard = document.getElementById('finalCard');
    const typewriterText = document.getElementById('typewriterText');
    const cursor = document.getElementById('cursor');

    // --- MENSAJE DE LA CARTA ---
    const letterMessage = `Feliz cumpleaños, eres la mejor y seguirás siéndolo mientras vidas tengas.

Gracias por compartir buenos momentos conmigo, eres una chica muy dulce espero que no cambies por nadie y por nada.

Te me has hecho muy especial estos últimos meses, aunque son poco significan mucho para mí.

Espero vernos un día y poder compartir mejores momentos.

Te quiero mucho.

— Stiven.`;

    // --- ESTADO DE LA APLICACIÓN ---
    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;
    
    let isPlayingMusic = false;
    let isMuted = false;
    let audioContext = null;
    let fallbackSynthActive = false;
    
    let time = 0;
    let currentPhase = 'intro'; // 'intro', 'growing', 'letter', 'desire', 'heart', 'finale'
    let sunflowers = [];
    let particles = [];
    let butterflies = [];
    let fireworks = [];
    let clouds = [];
    let stars = [];
    
    let windForce = 0;
    let targetFlowerCount = 1;

    // --- REAJUSTE DE VENTANA ---
    window.addEventListener('resize', () => {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
        initStars();
        initClouds();
    });

    // --- OCULTAR LOADER AL CARGAR ---
    setTimeout(() => {
        if (loader) {
            loader.classList.add('fade-out');
        }
    }, 1200);

    // ==========================================================================
    // SINTETIZADOR DE AUDIO BACKUP Y CONTROL DE MÚSICA
    // ==========================================================================
    function initAudioContext() {
        if (!audioContext) {
            const AudioContextClass = window.AudioContext || window.webkitAudioContext;
            audioContext = new AudioContextClass();
        }
        if (audioContext && audioContext.state === 'suspended') {
            audioContext.resume();
        }
    }

    function playAcousticMelody() {
        initAudioContext();
        if (!audioContext) return;
        
        fallbackSynthActive = true;
        isPlayingMusic = true;
        updateMusicUI();

        // Acordes y notas melódicas (Do mayor, Sol/Si, La menor, Fa mayor)
        const chords = [
            [261.63, 329.63, 392.00], // C
            [246.94, 293.66, 392.00], // G/B
            [220.00, 261.63, 329.63], // Am
            [174.61, 220.00, 349.23]  // F
        ];
        
        const melody = [
            [523.25, 659.25, 783.99], // C5, E5, G5
            [493.88, 587.33, 783.99], // B4, D5, G5
            [440.00, 523.25, 659.25], // A4, C5, E5
            [349.23, 440.00, 698.46]  // F4, A4, F5
        ];

        let chordIdx = 0;
        
        function playChordStep() {
            if (!fallbackSynthActive || !isPlayingMusic) return;
            
            const now = audioContext.currentTime;
            const currentChord = chords[chordIdx % chords.length];
            const currentMelody = melody[chordIdx % melody.length];
            
            // Arpegio suave de acompañamiento
            currentChord.forEach((freq, i) => {
                if (isMuted) return;
                const osc = audioContext.createOscillator();
                const gain = audioContext.createGain();
                
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(freq, now + i * 0.15);
                
                gain.gain.setValueAtTime(0.001, now + i * 0.15);
                gain.gain.linearRampToValueAtTime(0.12, now + i * 0.15 + 0.04);
                gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.15 + 1.6);
                
                osc.connect(gain);
                gain.connect(audioContext.destination);
                
                osc.start(now + i * 0.15);
                osc.stop(now + i * 0.15 + 1.7);
            });

            // Notas dulces en la voz superior
            currentMelody.forEach((freq, i) => {
                if (isMuted) return;
                const osc = audioContext.createOscillator();
                const gain = audioContext.createGain();
                
                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, now + 0.5 + i * 0.25);
                
                gain.gain.setValueAtTime(0.001, now + 0.5 + i * 0.25);
                gain.gain.linearRampToValueAtTime(0.15, now + 0.5 + i * 0.25 + 0.05);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5 + i * 0.25 + 1.3);
                
                osc.connect(gain);
                gain.connect(audioContext.destination);
                
                osc.start(now + 0.5 + i * 0.25);
                osc.stop(now + 0.5 + i * 0.25 + 1.4);
            });
            
            chordIdx++;
            setTimeout(playChordStep, 1800);
        }
        
        playChordStep();
    }

    function startMusic() {
        initAudioContext();
        
        if (bgMusic && bgMusic.src && bgMusic.src.endsWith('.mp3')) {
            const playPromise = bgMusic.play();
            if (playPromise !== undefined) {
                playPromise.then(() => {
                    isPlayingMusic = true;
                    updateMusicUI();
                }).catch(err => {
                    console.log("No mp3 audio found or blocked, activating acoustic synth:", err);
                    playAcousticMelody();
                });
            } else {
                playAcousticMelody();
            }
        } else {
            playAcousticMelody();
        }
    }

    function updateMusicUI() {
        musicPlayIcon.textContent = isPlayingMusic ? '⏸️' : '▶️';
        musicMuteIcon.textContent = isMuted ? '🔇' : '🔊';
        bgMusic.muted = isMuted;
    }

    toggleMusicBtn.addEventListener('click', () => {
        if (isPlayingMusic) {
            bgMusic.pause();
            isPlayingMusic = false;
            fallbackSynthActive = false;
        } else {
            startMusic();
        }
        updateMusicUI();
    });

    muteMusicBtn.addEventListener('click', () => {
        isMuted = !isMuted;
        updateMusicUI();
    });

    // ==========================================================================
    // CLASE GIRASOL PROCEDURAL CON FÍSICA Y SWAY (OPTIMIZADO 60 FPS)
    // ==========================================================================
    class Sunflower {
        constructor(x, y, scale = 1, isMain = false) {
            this.x = x;
            this.y = y;
            this.baseX = x;
            this.baseY = y;
            
            this.targetX = x;
            this.targetY = y;
            
            this.scale = 0;
            this.targetScale = scale;
            this.isMain = isMain;
            
            this.stemHeight = (100 + Math.random() * 60) * scale;
            this.swaySpeed = 0.8 + Math.random() * 0.8;
            this.swayOffset = Math.random() * Math.PI * 2;
            this.petalCount = 14;
            
            this.bloomSpeed = 0.03 + Math.random() * 0.02;
            this.lerpSpeed = 0.05;
            this.sway = 0;
        }

        update(time, wind) {
            if (this.scale < this.targetScale) {
                this.scale += this.bloomSpeed;
                if (this.scale > this.targetScale) this.scale = this.targetScale;
            }

            this.x += (this.targetX - this.x) * this.lerpSpeed;
            this.y += (this.targetY - this.y) * this.lerpSpeed;

            this.sway = Math.sin(time * this.swaySpeed + this.swayOffset) * (12 * wind) * this.scale;
        }

        draw(ctx) {
            if (this.scale <= 0.01) return;

            ctx.save();
            ctx.translate(this.x, this.y);

            // 1. Tallo verde
            const topX = this.sway;
            const topY = -this.stemHeight;

            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.quadraticCurveTo(topX * 0.5, topY * 0.5, topX, topY);
            ctx.strokeStyle = '#2d6a4f';
            ctx.lineWidth = Math.max(2.5, 6.5 * this.scale);
            ctx.lineCap = 'round';
            ctx.stroke();

            // 2. Hojas del tallo
            ctx.fillStyle = '#40916c';
            ctx.beginPath();
            ctx.ellipse(topX * 0.3 - 8 * this.scale, topY * 0.4, 12 * this.scale, 6 * this.scale, -Math.PI / 4, 0, Math.PI * 2);
            ctx.fill();

            ctx.beginPath();
            ctx.ellipse(topX * 0.3 + 8 * this.scale, topY * 0.3, 12 * this.scale, 6 * this.scale, Math.PI / 4, 0, Math.PI * 2);
            ctx.fill();

            // Translate a la cabeza del girasol
            ctx.translate(topX, topY);
            const flowerRadius = 20 * this.scale;
            const angleStep = (Math.PI * 2) / this.petalCount;

            // 3. Pétalos dorados amarillos (Optimizado sin alloc de gradiente por frame)
            for (let i = 0; i < this.petalCount; i++) {
                const angle = i * angleStep;
                ctx.save();
                ctx.rotate(angle);

                ctx.fillStyle = i % 2 === 0 ? '#ffd700' : '#f2a154';
                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.quadraticCurveTo(-5 * this.scale, -flowerRadius * 0.8, 0, -flowerRadius * 1.65);
                ctx.quadraticCurveTo(5 * this.scale, -flowerRadius * 0.8, 0, 0);
                ctx.fill();

                ctx.restore();
            }

            // 4. Centro oscuro café
            ctx.beginPath();
            ctx.arc(0, 0, flowerRadius * 0.7, 0, Math.PI * 2);
            ctx.fillStyle = '#3d2b1f';
            ctx.fill();

            // Semillas doradas
            ctx.fillStyle = '#f9d342';
            for (let s = 0; s < 8; s++) {
                const r = (s / 8) * (flowerRadius * 0.45);
                const a = s * 2.4;
                ctx.beginPath();
                ctx.arc(Math.cos(a) * r, Math.sin(a) * r, 1.2 * this.scale, 0, Math.PI * 2);
                ctx.fill();
            }

            ctx.restore();
        }
    }

    // ==========================================================================
    // ELEMENTOS DE FONDO (MARIPOSAS, NUBES, PARTÍCULAS, ESTRELLAS, FUEGOS)
    // ==========================================================================
    function initClouds() {
        clouds = [];
        for (let i = 0; i < 5; i++) {
            clouds.push({
                x: Math.random() * width,
                y: Math.random() * (height * 0.35),
                scale: 0.8 + Math.random() * 0.8,
                speed: 0.3 + Math.random() * 0.4,
                opacity: 0.25 + Math.random() * 0.2
            });
        }
    }

    function initStars() {
        stars = [];
        for (let i = 0; i < 120; i++) {
            stars.push({
                x: Math.random() * width,
                y: Math.random() * height * 0.7,
                size: Math.random() * 2,
                alpha: Math.random(),
                speed: 0.01 + Math.random() * 0.02
            });
        }
    }

    function initButterflies() {
        butterflies = [];
        for (let i = 0; i < 6; i++) {
            butterflies.push({
                x: Math.random() * width,
                y: height * 0.4 + Math.random() * (height * 0.4),
                vx: (Math.random() - 0.5) * 1.5,
                vy: (Math.random() - 0.5) * 1.5,
                wingAngle: 0,
                wingSpeed: 0.15 + Math.random() * 0.1,
                size: 8 + Math.random() * 6
            });
        }
    }

    function initParticles() {
        particles = [];
        for (let i = 0; i < 60; i++) {
            particles.push({
                x: Math.random() * width,
                y: Math.random() * height,
                radius: 1 + Math.random() * 3,
                vy: -0.3 - Math.random() * 0.5,
                vx: (Math.random() - 0.5) * 0.4,
                alpha: Math.random() * 0.7
            });
        }
    }

    function createFirework() {
        if (currentPhase !== 'finale' && currentPhase !== 'heart') return;
        
        const fx = Math.random() * width;
        const fy = height * 0.15 + Math.random() * (height * 0.3);
        const count = 35 + Math.floor(Math.random() * 25);
        
        for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 * i) / count;
            const speed = 2 + Math.random() * 4;
            fireworks.push({
                x: fx,
                y: fy,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                alpha: 1,
                color: Math.random() > 0.5 ? '#ffd700' : '#ff9f1c',
                size: 2 + Math.random() * 2
            });
        }
    }

    // Inicialización de colecciones
    initClouds();
    initStars();
    initButterflies();
    initParticles();

    // Primer girasol en el centro
    sunflowers.push(new Sunflower(width / 2, height * 0.88, 1.2, true));

    // ==========================================================================
    // CREACIÓN MULTIPLICADA DE GIRASOLES
    // ==========================================================================
    function addSunflowersBatch(count) {
        for (let i = 0; i < count; i++) {
            const x = Math.random() * width;
            // Distribuir en la mitad inferior
            const y = height * 0.6 + Math.random() * (height * 0.35);
            // Escala según profundidad
            const scale = 0.35 + (y / height) * 0.65;
            
            const sf = new Sunflower(x, y, scale);
            sunflowers.push(sf);
        }
        // Ordenar por profundidad una sola vez al agregar
        sunflowers.sort((a, b) => a.y - b.y);
    }

    // ==========================================================================
    // PUNTOS PARA FORMAR LA PALABRA "DESIRE" Y EL CORAZÓN
    // ==========================================================================
    function getDesireLetterPoints() {
        const points = [];
        const scale = Math.min(width, height) * 0.0035;
        const startX = width / 2 - 240 * scale;
        const startY = height * 0.32;

        // Definición matricial sencilla de letras D-E-S-I-R-E
        const letterGrid = [
            // D
            {x: 0, y: 0}, {x: 0, y: 20}, {x: 0, y: 40}, {x: 0, y: 60}, {x: 15, y: 0}, {x: 25, y: 15}, {x: 25, y: 45}, {x: 15, y: 60},
            // E
            {x: 50, y: 0}, {x: 50, y: 30}, {x: 50, y: 60}, {x: 65, y: 0}, {x: 65, y: 30}, {x: 65, y: 60},
            // S
            {x: 100, y: 0}, {x: 90, y: 15}, {x: 100, y: 30}, {x: 110, y: 45}, {x: 100, y: 60},
            // I
            {x: 130, y: 0}, {x: 130, y: 30}, {x: 130, y: 60},
            // R
            {x: 150, y: 0}, {x: 150, y: 30}, {x: 150, y: 60}, {x: 165, y: 0}, {x: 165, y: 25}, {x: 165, y: 60},
            // E
            {x: 190, y: 0}, {x: 190, y: 30}, {x: 190, y: 60}, {x: 205, y: 0}, {x: 205, y: 30}, {x: 205, y: 60}
        ];

        letterGrid.forEach(p => {
            points.push({
                x: startX + p.x * 2.2 * scale,
                y: startY + p.y * scale
            });
        });

        return points;
    }

    function getHeartPoints(count) {
        const points = [];
        const scale = Math.min(width, height) * 0.018;
        const centerX = width / 2;
        const centerY = height * 0.42;

        for (let i = 0; i < count; i++) {
            const t = (Math.PI * 2 * i) / count;
            const x = 16 * Math.pow(Math.sin(t), 3);
            const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
            
            points.push({
                x: centerX + x * scale,
                y: centerY + y * scale
            });
        }
        return points;
    }

    // ==========================================================================
    // SECUENCIA DE ANIMACIÓN Y TRANSICIÓN DE PANTALLAS
    // ==========================================================================
    startBtn.addEventListener('click', () => {
        // Ocultar primera pantalla
        welcomeScreen.classList.remove('active');
        welcomeScreen.classList.add('hidden');
        
        // Iniciar música
        startMusic();
        musicControls.classList.remove('hidden');

        // Fase: Crecimiento exponencial de girasoles
        currentPhase = 'growing';
        
        // Agregar masivamente girasoles progresivamente (Optimizado para 60 FPS)
        let spawnStep = 0;
        const spawnInterval = setInterval(() => {
            spawnStep++;
            if (spawnStep === 1) addSunflowersBatch(15);
            else if (spawnStep === 2) addSunflowersBatch(20);
            else if (spawnStep === 3) addSunflowersBatch(25);
            else if (spawnStep === 4) addSunflowersBatch(25);
            else {
                clearInterval(spawnInterval);
                // Iniciar la carta
                setTimeout(startLetterPhase, 1200);
            }
        }, 500);
    });

    function startLetterPhase() {
        currentPhase = 'letter';
        contentOverlay.classList.remove('hidden');
        letterCard.classList.remove('hidden');

        // Efecto Máquina de Escribir
        let charIndex = 0;
        typewriterText.textContent = '';

        const typeInterval = setInterval(() => {
            if (charIndex < letterMessage.length) {
                typewriterText.textContent += letterMessage.charAt(charIndex);
                charIndex++;
            } else {
                clearInterval(typeInterval);
                cursor.style.display = 'none';

                // Mostrar tarjeta de recuerdo tras terminar la carta
                setTimeout(() => {
                    memoryCard.classList.remove('hidden');
                    
                    // Iniciar transformación a DESIRE y Corazón
                    setTimeout(startDesirePhase, 4000);
                }, 1000);
            }
        }, 45);
    }

    function startDesirePhase() {
        currentPhase = 'desire';
        skyBg.classList.add('night');

        // Formar la palabra DESIRE con los girasoles
        const desirePoints = getDesireLetterPoints();
        sunflowers.forEach((sf, index) => {
            const pt = desirePoints[index % desirePoints.length];
            sf.targetX = pt.x;
            sf.targetY = pt.y + 40;
            sf.targetScale = 0.5 + Math.random() * 0.3;
        });

        // Transición de DESIRE a CORAZÓN
        setTimeout(() => {
            currentPhase = 'heart';
            const heartPoints = getHeartPoints(sunflowers.length);
            
            sunflowers.forEach((sf, index) => {
                const pt = heartPoints[index % heartPoints.length];
                sf.targetX = pt.x;
                sf.targetY = pt.y;
                sf.targetScale = 0.6;
            });

            // Mostrar tarjeta final y fuegos artificiales
            setTimeout(() => {
                currentPhase = 'finale';
                letterCard.classList.add('hidden');
                memoryCard.classList.add('hidden');
                finalCard.classList.remove('hidden');
                
                // Lanzar fuegos artificiales periódicos
                setInterval(createFirework, 700);
            }, 3000);
        }, 5000);
    }

    replayBtn.addEventListener('click', () => {
        location.reload();
    });

    // ==========================================================================
    // BUCLE PRINCIPAL DE RENDERIZADO (60 FPS)
    // ==========================================================================
    function animate() {
        time += 0.02;
        windForce = Math.sin(time * 0.8) * 0.5 + 0.5;

        // Limpiar Canvas
        ctx.clearRect(0, 0, width, height);

        // 1. Dibujar Estrellas si es de noche
        if (skyBg.classList.contains('night')) {
            ctx.fillStyle = '#ffffff';
            stars.forEach(s => {
                ctx.globalAlpha = Math.abs(Math.sin(time * s.speed + s.alpha));
                ctx.beginPath();
                ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
                ctx.fill();
            });
            ctx.globalAlpha = 1;
        }

        // 2. Dibujar Nubes
        clouds.forEach(c => {
            c.x += c.speed;
            if (c.x > width + 150) c.x = -150;

            ctx.save();
            ctx.fillStyle = `rgba(255, 235, 210, ${c.opacity})`;
            ctx.beginPath();
            ctx.arc(c.x, c.y, 40 * c.scale, 0, Math.PI * 2);
            ctx.arc(c.x + 30 * c.scale, c.y - 10 * c.scale, 50 * c.scale, 0, Math.PI * 2);
            ctx.arc(c.x + 70 * c.scale, c.y, 40 * c.scale, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        });

        // 3. Dibujar Campo Verde en la base (Solo si no estamos en modo corazón)
        if (currentPhase !== 'heart' && currentPhase !== 'finale') {
            const hillGradient = ctx.createLinearGradient(0, height * 0.6, 0, height);
            hillGradient.addColorStop(0, 'rgba(45, 106, 79, 0.4)');
            hillGradient.addColorStop(1, 'rgba(15, 52, 36, 0.8)');
            
            ctx.fillStyle = hillGradient;
            ctx.beginPath();
            ctx.moveTo(0, height * 0.7);
            ctx.quadraticCurveTo(width * 0.5, height * 0.65, width, height * 0.72);
            ctx.lineTo(width, height);
            ctx.lineTo(0, height);
            ctx.fill();
        }

        // 4. Actualizar y Dibujar Girasoles
        sunflowers.forEach(sf => {
            sf.update(time, windForce);
            sf.draw(ctx);
        });

        // 5. Dibujar Partículas Doradas de Viento
        ctx.fillStyle = '#ffd700';
        particles.forEach(p => {
            p.y += p.vy;
            p.x += p.vx + windForce * 0.5;
            if (p.y < 0) p.y = height;
            if (p.x > width) p.x = 0;

            ctx.globalAlpha = p.alpha;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            ctx.fill();
        });
        ctx.globalAlpha = 1;

        // 6. Dibujar Mariposas 🦋
        butterflies.forEach(b => {
            b.x += b.vx + Math.sin(time * 2) * 0.5;
            b.y += b.vy + Math.cos(time * 1.5) * 0.5;
            b.wingAngle += b.wingSpeed;

            if (b.x < 0) b.x = width;
            if (b.x > width) b.x = 0;
            if (b.y < 0) b.y = height;
            if (b.y > height) b.y = 0;

            ctx.save();
            ctx.translate(b.x, b.y);
            ctx.fillStyle = '#ffd700';

            // Ala izquierda
            ctx.beginPath();
            ctx.ellipse(-b.size * 0.5, 0, b.size * Math.abs(Math.sin(b.wingAngle)), b.size * 0.6, Math.PI / 4, 0, Math.PI * 2);
            ctx.fill();

            // Ala derecha
            ctx.beginPath();
            ctx.ellipse(b.size * 0.5, 0, b.size * Math.abs(Math.sin(b.wingAngle)), b.size * 0.6, -Math.PI / 4, 0, Math.PI * 2);
            ctx.fill();

            ctx.restore();
        });

        // 7. Dibujar Fuegos Artificiales
        for (let i = fireworks.length - 1; i >= 0; i--) {
            const fw = fireworks[i];
            fw.x += fw.vx;
            fw.y += fw.vy;
            fw.vy += 0.05; // Gravedad
            fw.alpha -= 0.015;

            if (fw.alpha <= 0) {
                fireworks.splice(i, 1);
                continue;
            }

            ctx.save();
            ctx.globalAlpha = fw.alpha;
            ctx.fillStyle = fw.color;
            ctx.beginPath();
            ctx.arc(fw.x, fw.y, fw.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        requestAnimationFrame(animate);
    }

    // Iniciar bucle de renderizado
    animate();
});
