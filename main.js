
window.abrirModalEncuesta = function() {
    const modal = document.getElementById('survey-modal');
    if (modal) {
        modal.classList.add('show');
    }
};

window.cerrarModalEncuesta = function() {
    const modal = document.getElementById('survey-modal');
    if (modal) {
        modal.classList.remove('show');
    }
};

document.addEventListener('DOMContentLoaded', () => {
    const menuBtn = document.getElementById('menu-btn');
    const navMenu = document.getElementById('nav-menu');
    const navItems = Array.from(document.querySelectorAll('.nav-item'));
    const slides = Array.from(document.querySelectorAll('.slide'));
    const prevBtn = document.getElementById('btn-prev-slide');
    const nextBtn = document.getElementById('btn-next-slide');
    const indicator = document.getElementById('slide-indicator');

    let currentIndex = 0;

    function mostrarDiapositiva(index) {
        if (!slides.length) return;
        currentIndex = (index + slides.length) % slides.length;
        const targetSlide = slides[currentIndex];

        slides.forEach((slide, i) => {
            slide.classList.toggle('active', i === currentIndex);
        });

        navItems.forEach((item) => {
            item.classList.toggle('active', item.getAttribute('data-target') === targetSlide.id);
        });

        if (indicator) {
            indicator.textContent = `Diapositiva ${currentIndex + 1} de ${slides.length}`;
        }

        if (navMenu) navMenu.classList.remove('open');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    if (menuBtn && navMenu) {
        menuBtn.addEventListener('click', () => {
            navMenu.classList.toggle('open');
        });
    }

    navItems.forEach((btn) => {
        btn.addEventListener('click', () => {
            const targetId = btn.getAttribute('data-target');
            const idx = slides.findIndex((s) => s.id === targetId);
            if (idx !== -1) mostrarDiapositiva(idx);
        });
    });

    if (prevBtn) {
        prevBtn.addEventListener('click', () => mostrarDiapositiva(currentIndex - 1));
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', () => mostrarDiapositiva(currentIndex + 1));
    }

    mostrarDiapositiva(0);
    iniciarSaludoAnimado();
    iniciarParticulas();
    iniciarSimuladorOndas();
    configurarEncuesta();
    configurarMusicaFondo();
    actualizarTabulacion();
    dibujarCircunferenciaUnitaria();
    dibujarOndasPioneros();
    dibujarDiagramaWifi();
    dibujarDiagramaAudio();
    dibujarDiagramaGraficos3D();
});

function configurarMusicaFondo() {
    const boton = document.getElementById('music-toggle');
    const introSplash = document.getElementById('intro-splash');
    const icono = boton ? boton.querySelector('.music-icon') : null;
    const etiqueta = boton ? boton.querySelector('.music-label') : null;

    let context = null;
    let masterGain = null;
    let arpegioId = null;
    let reproduciendo = false;
    const notas = [261.63, 329.63, 392.00, 523.25, 392.00, 329.63, 293.66, 369.99];
    let notaActual = 0;

    function crearAudio() {
        if (context) return;
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return;

        context = new AudioContext();
        masterGain = context.createGain();
        masterGain.gain.value = 0.055;
        masterGain.connect(context.destination);
    }

    function tocarNota(frecuencia) {
        if (!context || !masterGain) return;

        const ahora = context.currentTime;
        const oscilador = context.createOscillator();
        const envolvente = context.createGain();
        const filtro = context.createBiquadFilter();

        oscilador.type = 'sine';
        oscilador.frequency.value = frecuencia;
        filtro.type = 'lowpass';
        filtro.frequency.value = 1100;
        filtro.Q.value = 1.2;

        envolvente.gain.setValueAtTime(0.0001, ahora);
        envolvente.gain.exponentialRampToValueAtTime(0.42, ahora + 0.15);
        envolvente.gain.exponentialRampToValueAtTime(0.0001, ahora + 1.8);

        oscilador.connect(filtro);
        filtro.connect(envolvente);
        envolvente.connect(masterGain);
        oscilador.start(ahora);
        oscilador.stop(ahora + 1.9);
    }

    function actualizarBoton() {
        if (!boton) return;
        boton.classList.toggle('paused', !reproduciendo);
        if (icono) icono.textContent = reproduciendo ? '🔊' : '🔇';
        if (etiqueta) etiqueta.textContent = reproduciendo ? 'Música' : 'Silencio';
        boton.setAttribute('aria-label', reproduciendo ? 'Pausar música de fondo' : 'Reanudar música de fondo');
        boton.title = reproduciendo ? 'Pausar música' : 'Reanudar música';
    }

    async function iniciarMusica() {
        crearAudio();
        if (!context || reproduciendo) {
            if (context && context.state === 'suspended') await context.resume();
            return;
        }

        await context.resume();
        reproduciendo = true;
        tocarNota(notas[notaActual]);
        notaActual = (notaActual + 1) % notas.length;

        arpegioId = window.setInterval(() => {
            tocarNota(notas[notaActual]);
            notaActual = (notaActual + 1) % notas.length;
        }, 720);
        actualizarBoton();
    }

    async function pausarMusica() {
        if (context && context.state === 'running') {
            await context.suspend();
        }
        reproduciendo = false;
        if (arpegioId) {
            window.clearInterval(arpegioId);
            arpegioId = null;
        }
        actualizarBoton();
    }

    async function alternarMusica() {
        if (reproduciendo) {
            await pausarMusica();
        } else {
            await iniciarMusica();
        }
    }

    if (boton) boton.addEventListener('click', alternarMusica);
    if (introSplash) introSplash.addEventListener('click', iniciarMusica);
    if (introSplash) {
        introSplash.addEventListener('keydown', (evento) => {
            if (evento.key === 'Enter' || evento.key === ' ') iniciarMusica();
        });
    }

    actualizarBoton();
}

function iniciarSaludoAnimado() {
    const introSplash = document.getElementById('intro-splash');
    const welcomeStage = document.getElementById('welcome-stage');
    const btnComenzar = document.getElementById('btn-comenzar');
    const canvas = document.getElementById('welcome-wave-canvas');

    if (!introSplash || !welcomeStage) return;

    let animId = null;
    let resizeHandler = null;
    let abierto = false;

    function arrancarOndasSaludo() {
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        let t = 0;

        function resize() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        }

        if (resizeHandler) {
            window.removeEventListener('resize', resizeHandler);
        }
        resizeHandler = resize;
        window.addEventListener('resize', resizeHandler);
        resize();

        const ondas = [
            { amp: 52, freq: 0.011, speed: 0.045, color: 'rgba(56, 189, 248, 0.65)', width: 3.5 },
            { amp: 68, freq: 0.008, speed: -0.032, color: 'rgba(236, 72, 153, 0.55)', width: 3 },
            { amp: 36, freq: 0.017, speed: 0.06, color: 'rgba(167, 139, 250, 0.55)', width: 2.5 }
        ];

        function dibujar() {
            const w = canvas.width;
            const h = canvas.height;
            ctx.clearRect(0, 0, w, h);

            ondas.forEach((onda, i) => {
                ctx.beginPath();
                ctx.strokeStyle = onda.color;
                ctx.lineWidth = onda.width;
                for (let x = 0; x <= w; x += 4) {
                    const y = h / 2 + Math.sin(x * onda.freq + t * onda.speed + i) * onda.amp;
                    if (x === 0) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);
                }
                ctx.stroke();
            });

            t += 1;
            animId = requestAnimationFrame(dibujar);
        }
        dibujar();
    }

    function abrirSaludo() {
        if (abierto) return;
        abierto = true;
        introSplash.style.opacity = '0';
        introSplash.style.transform = 'scale(1.12)';

        setTimeout(() => {
            introSplash.style.display = 'none';
            welcomeStage.style.display = 'flex';
            welcomeStage.setAttribute('aria-hidden', 'false');
            requestAnimationFrame(() => {
                welcomeStage.classList.add('active');
                welcomeStage.style.opacity = '1';
            });
            arrancarOndasSaludo();
        }, 300);
    }

    introSplash.addEventListener('click', abrirSaludo);
    introSplash.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            abrirSaludo();
        }
    });

    if (btnComenzar) {
        btnComenzar.addEventListener('click', () => {
            welcomeStage.style.opacity = '0';
            welcomeStage.style.transform = 'scale(1.05)';
            setTimeout(() => {
                welcomeStage.classList.remove('active');
                welcomeStage.style.display = 'none';
                welcomeStage.setAttribute('aria-hidden', 'true');
                if (animId) cancelAnimationFrame(animId);
                if (resizeHandler) window.removeEventListener('resize', resizeHandler);
            }, 400);
        });
    }
}

function iniciarParticulas() {
    const canvas = document.getElementById('bg-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resize);
    resize();

    const colors = ['#22d3ee', '#ff5da2', '#ffd166', '#a78bfa'];
    const particles = Array.from({ length: 35 }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() > 0.5 ? 6 : 4,
        dx: (Math.random() - 0.5) * 0.9,
        dy: (Math.random() - 0.5) * 0.9,
        color: colors[Math.floor(Math.random() * colors.length)]
    }));

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach((p) => {
            p.x += p.dx;
            p.y += p.dy;
            if (p.x < 0 || p.x > canvas.width) p.dx *= -1;
            if (p.y < 0 || p.y > canvas.height) p.dy *= -1;

            ctx.save();
            ctx.fillStyle = p.color;
            ctx.globalAlpha = 0.5;
            ctx.fillRect(
                Math.round(p.x / 4) * 4,
                Math.round(p.y / 4) * 4,
                p.r,
                p.r
            );
            ctx.restore();
        });
        requestAnimationFrame(animate);
    }
    animate();
}

function iniciarSimuladorOndas() {
    const canvas = document.getElementById('wave-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const sliderA = document.getElementById('slider-a');
    const sliderB = document.getElementById('slider-b');
    const sliderC = document.getElementById('slider-c');
    const sliderD = document.getElementById('slider-d');

    const valA = document.getElementById('val-a');
    const valB = document.getElementById('val-b');
    const valC = document.getElementById('val-c');
    const valD = document.getElementById('val-d');

    const formulaBanner = document.getElementById('formula-activa');
    const modeButtons = Array.from(document.querySelectorAll('.wave-mode-btn[data-wave]'));
    const pauseBtn = document.getElementById('btn-pausa-onda');

    let waveType = 'sin';
    let pausada = false;
    let phaseAnim = 0;

    modeButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            waveType = btn.getAttribute('data-wave') || 'sin';
            modeButtons.forEach((b) => b.classList.toggle('active', b === btn));
            if (formulaBanner) {
                const etiquetas = {
                    sin: 'Ecuación General: y = A · sin(B(x - C)) + D',
                    cos: 'Ecuación General: y = A · cos(B(x - C)) + D',
                    tan: 'Ecuación General: y = A · tan(B(x - C)) + D'
                };
                formulaBanner.textContent = etiquetas[waveType] || etiquetas.sin;
            }
        });
    });

    if (pauseBtn) {
        pauseBtn.addEventListener('click', () => {
            pausada = !pausada;
            pauseBtn.textContent = pausada ? 'Reanudar' : 'Pausar / Reanudar';
        });
    }

    function drawWave() {
        if (!sliderA || !sliderB || !sliderC || !sliderD) return;
        const A = parseFloat(sliderA.value);
        const B = parseFloat(sliderB.value);
        const C = parseFloat(sliderC.value);
        const D = parseFloat(sliderD.value);

        if (valA) valA.textContent = A.toFixed(1);
        if (valB) valB.textContent = B.toFixed(1);
        if (valC) valC.textContent = C.toFixed(1);
        if (valD) valD.textContent = D.toFixed(1);

        const w = canvas.width;
        const h = canvas.height;
        ctx.clearRect(0, 0, w, h);

        ctx.strokeStyle = 'rgba(255,255,255,0.2)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, h / 2);
        ctx.lineTo(w, h / 2);
        ctx.moveTo(w / 2, 0);
        ctx.lineTo(w / 2, h);
        ctx.stroke();

        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 3;
        ctx.beginPath();

        let prevDiscontinuous = false;
        for (let px = 0; px < w; px++) {
            const x = (px - w / 2) / 50;
            const arg = B * (x - C) + phaseAnim;
            let val = 0;

            if (waveType === 'cos') {
                val = Math.cos(arg);
            } else if (waveType === 'tan') {
                const c = Math.cos(arg);
                if (Math.abs(c) < 0.04) {
                    prevDiscontinuous = true;
                    continue;
                }
                val = Math.max(-4, Math.min(4, Math.sin(arg) / c));
            } else {
                val = Math.sin(arg);
            }

            const y = A * val + D;
            const py = h / 2 - y * 45;

            if (px === 0 || prevDiscontinuous) {
                ctx.moveTo(px, py);
                prevDiscontinuous = false;
            } else {
                ctx.lineTo(px, py);
            }
        }
        ctx.stroke();

        if (!pausada) {
            phaseAnim += 0.03;
        }
        requestAnimationFrame(drawWave);
    }
    drawWave();
}

const votos = JSON.parse(localStorage.getItem('encuesta_trig_votos')) || [
    { nombre: 'Demo Estudiante', app: 'Wi-Fi y Señales' }
];

function configurarEncuesta() {
    const form = document.getElementById('survey-form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const nombreEl = document.getElementById('student-name');
        const q2El = document.getElementById('q2');
        if (!nombreEl || !q2El) return;

        const nombre = nombreEl.value.trim();
        const app = q2El.value;

        votos.push({ nombre, app });
        localStorage.setItem('encuesta_trig_votos', JSON.stringify(votos));

        form.reset();
        window.cerrarModalEncuesta();
        actualizarTabulacion();
        alert(`¡Gracias ${nombre}! Tu respuesta fue registrada con éxito.`);
    });
}

function actualizarTabulacion() {
    const total = votos.length;
    const totalEl = document.getElementById('total-votos');
    if (totalEl) totalEl.textContent = total;

    const conteo = {
        'Wi-Fi y Señales': 0,
        'Audio MP3': 0,
        'Gráficos 3D': 0
    };

    votos.forEach((v) => {
        if (conteo[v.app] !== undefined) conteo[v.app]++;
    });

    const container = document.getElementById('bars-container');
    if (!container) return;
    container.innerHTML = '';

    Object.entries(conteo).forEach(([categoria, cantidad]) => {
        const pct = total > 0 ? Math.round((cantidad / total) * 100) : 0;
        container.innerHTML += `
            <div class="bar-row">
                <div class="bar-label">
                    <span>${categoria}</span>
                    <span>${cantidad} votos (${pct}%)</span>
                </div>
                <div class="bar-track">
                    <div class="bar-fill" style="width: ${pct}%"></div>
                </div>
            </div>
        `;
    });
}

function dibujarCircunferenciaUnitaria() {
    const canvas = document.getElementById('unit-circle-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h / 2 + 6;
    const r = 72;
    const angle = Math.PI / 4; // 45°

    ctx.clearRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.5)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(16, cy);
    ctx.lineTo(w - 16, cy);
    ctx.moveTo(cx, 16);
    ctx.lineTo(cx, h - 14);
    ctx.stroke();

    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    const px = cx + r * Math.cos(angle);
    const py = cy - r * Math.sin(angle);

    ctx.strokeStyle = '#ec4899';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(px, cy);
    ctx.stroke();

    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(px, cy);
    ctx.lineTo(px, py);
    ctx.stroke();

    ctx.strokeStyle = '#4f46e5';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(px, py);
    ctx.stroke();

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(px, py, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = '600 12px Segoe UI, sans-serif';
    ctx.fillStyle = '#be185d';
    ctx.fillText('cos(θ)', (cx + px) / 2 - 18, cy + 16);

    ctx.fillStyle = '#047857';
    ctx.fillText('sin(θ)', px + 7, (cy + py) / 2 + 4);

    ctx.fillStyle = '#3730a3';
    ctx.fillText('r = 1', (cx + px) / 2 - 26, (cy + py) / 2 - 8);
}

function dibujarOndasPioneros() {
    const canvas = document.getElementById('fourier-preview-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    const midY = h / 2;

    ctx.clearRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(14, midY);
    ctx.lineTo(w - 14, midY);
    ctx.stroke();

    ctx.strokeStyle = '#06b6d4';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 14; x <= w - 14; x++) {
        const t = ((x - 14) / (w - 28)) * Math.PI * 4;
        const y = midY - Math.sin(t) * 42;
        if (x === 14) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.strokeStyle = '#ec4899';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let x = 14; x <= w - 14; x++) {
        const t = ((x - 14) / (w - 28)) * Math.PI * 4;
        const sum = (Math.sin(t) + Math.sin(3 * t) / 3) * 44;
        const y = midY - sum;
        if (x === 14) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.font = '600 12px Segoe UI, sans-serif';
    ctx.fillStyle = '#0891b2';
    ctx.fillText('— sin(x)', 20, 22);
    ctx.fillStyle = '#db2777';
    ctx.fillText('— sin(x) + sin(3x)/3', 95, 22);
}

function dibujarDiagramaWifi() {
    const canvas = document.getElementById('wifi-wave-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    const midY = h / 2;

    ctx.clearRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(10, midY);
    ctx.lineTo(w - 10, midY);
    ctx.stroke();

    ctx.strokeStyle = '#4f46e5';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 10; x <= w - 10; x++) {
        const norm = (x - 10) / (w - 20);
        const modAmp = norm < 0.5 ? 38 : 16;
        const y = midY - Math.sin(norm * Math.PI * 18) * modAmp;
        if (x === 10) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    }
    ctx.stroke();
}

function dibujarDiagramaAudio() {
    const canvas = document.getElementById('audio-wave-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    const midY = h / 2;

    ctx.clearRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(10, midY);
    ctx.lineTo(w - 10, midY);
    ctx.stroke();

    ctx.strokeStyle = '#ec4899';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 10; x <= w - 10; x++) {
        const t = ((x - 10) / (w - 20)) * Math.PI * 6;
        const signal = 0.6 * Math.sin(t) + 0.3 * Math.sin(3 * t) + 0.15 * Math.cos(7 * t);
        const y = midY - signal * 42;
        if (x === 10) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    }
    ctx.stroke();
}

function dibujarDiagramaGraficos3D() {
    const canvas = document.getElementById('graphics-orbit-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const r = 44;
    const theta = Math.PI / 3;

    ctx.clearRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(15, cy);
    ctx.lineTo(w - 15, cy);
    ctx.moveTo(cx, 12);
    ctx.lineTo(cx, h - 12);
    ctx.stroke();

    ctx.strokeStyle = '#06b6d4';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    const px = cx + r * Math.cos(theta);
    const py = cy - r * Math.sin(theta);

    ctx.strokeStyle = '#4f46e5';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(px, py);
    ctx.stroke();

    ctx.fillStyle = '#ec4899';
    ctx.beginPath();
    ctx.arc(px, py, 4.5, 0, Math.PI * 2);
    ctx.fill();
}
