document.addEventListener('DOMContentLoaded', () => {
    // 1. Usuarios simulados (sin base de datos)
    const USUARIOS_SELVA = {
        mowgli: {
            clave: 'selva2026',
            nombre: 'Mowgli, el Cachorro Humano',
            mensaje: 'La manada te da la bienvenida. Todos los senderos de la selva están abiertos para ti.'
        },
        baloo: {
            clave: 'vitalidad',
            nombre: 'Baloo, Maestro del Ritmo',
            mensaje: '¡Busca lo más vital! Has accedido sin preocupaciones al corazón de la jungla.'
        },
        bagheera: {
            clave: 'pantera',
            nombre: 'Bagheera, Guardián Nocturno',
            mensaje: 'Tu sigilo y sabiduría te han permitido cruzar las puertas del templo.'
        }
    };

    // Referencias del DOM
    const loginForm = document.getElementById('loginForm');
    const loginCard = document.getElementById('loginCard');
    const welcomePanel = document.getElementById('welcomePanel');
    const inputUsuario = document.getElementById('usuario');
    const inputClave = document.getElementById('clave');
    const togglePassword = document.getElementById('togglePassword');
    const mensajeEstado = document.getElementById('mensajeEstado');
    const welcomeTitle = document.getElementById('welcomeTitle');
    const welcomeText = document.getElementById('welcomeText');
    const btnSalir = document.getElementById('btnSalir');
    const btnReplayIntro = document.getElementById('btnReplayIntro');

    const monkeySwing = document.getElementById('monkeySwing');
    const templeMountain = document.getElementById('templeMountain');

    // 2. Sistema de Canvas: Luciérnagas + Polvareda + Estrellas de impacto
    const canvas = document.getElementById('fireflies');
    const ctx = canvas.getContext('2d');
    let width, height;
    let fireflies = [];
    let dustClouds = [];
    let impactStars = [];

    function resizeCanvas() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    }

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    class Firefly {
        constructor() {
            this.reset();
        }
        reset() {
            this.x = Math.random() * width;
            this.y = Math.random() * height;
            this.radius = Math.random() * 2.5 + 1;
            this.speedX = (Math.random() - 0.5) * 0.7;
            this.speedY = (Math.random() - 0.5) * 0.7 - 0.15;
            this.alpha = Math.random();
            this.fadeSpeed = Math.random() * 0.015 + 0.005;
            this.growing = Math.random() > 0.5;
        }
        update() {
            this.x += this.speedX;
            this.y += this.speedY;

            if (this.growing) {
                this.alpha += this.fadeSpeed;
                if (this.alpha >= 1) this.growing = false;
            } else {
                this.alpha -= this.fadeSpeed;
                if (this.alpha <= 0.1) this.growing = true;
            }

            if (this.x < 0 || this.x > width || this.y < 0 || this.y > height) {
                this.reset();
            }
        }
        draw() {
            ctx.beginPath();
            const gradient = ctx.createRadialGradient(
                this.x, this.y, 0,
                this.x, this.y, this.radius * 4
            );
            gradient.addColorStop(0, `rgba(255, 230, 128, ${this.alpha})`);
            gradient.addColorStop(0.5, `rgba(170, 235, 90, ${this.alpha * 0.4})`);
            gradient.addColorStop(1, 'rgba(170, 235, 90, 0)');

            ctx.fillStyle = gradient;
            ctx.arc(this.x, this.y, this.radius * 4, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    // Nubes de polvo generadas por el golpe del mono
    class DustParticle {
        constructor(originX, originY, isCenterBurst = false) {
            this.x = originX + (Math.random() - 0.5) * 40;
            this.y = originY + (Math.random() - 0.5) * 40;
            const angle = isCenterBurst
                ? Math.random() * Math.PI * 2
                : (Math.random() * Math.PI * 0.9) - Math.PI * 0.35;
            const speed = isCenterBurst
                ? Math.random() * 7 + 2
                : Math.random() * 11 + 4;

            this.vx = Math.cos(angle) * speed;
            this.vy = Math.sin(angle) * speed - 1.5;
            this.radius = Math.random() * 28 + 16;
            this.maxRadius = this.radius * (Math.random() * 1.4 + 1.4);
            this.alpha = Math.random() * 0.45 + 0.45;
            this.decay = Math.random() * 0.012 + 0.008;
            // Tonos tierra cálida / arena de templo antiguo
            const palette = ['218, 195, 145', '196, 168, 118', '235, 215, 175'];
            this.color = palette[Math.floor(Math.random() * palette.length)];
        }
        update() {
            this.x += this.vx;
            this.y += this.vy;
            this.vx *= 0.93; // Fricción del aire
            this.vy *= 0.93;
            if (this.radius < this.maxRadius) {
                this.radius += 0.65;
            }
            this.alpha -= this.decay;
        }
        draw() {
            if (this.alpha <= 0) return;
            ctx.beginPath();
            const grad = ctx.createRadialGradient(
                this.x, this.y, this.radius * 0.15,
                this.x, this.y, this.radius
            );
            grad.addColorStop(0, `rgba(${this.color}, ${this.alpha})`);
            grad.addColorStop(0.65, `rgba(${this.color}, ${this.alpha * 0.55})`);
            grad.addColorStop(1, `rgba(${this.color}, 0)`);
            ctx.fillStyle = grad;
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    // Estrellas cómicas del choque
    class ImpactStar {
        constructor(x, y) {
            this.x = x;
            this.y = y;
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 6 + 3;
            this.vx = Math.cos(angle) * speed;
            this.vy = Math.sin(angle) * speed - 2;
            this.size = Math.random() * 7 + 5;
            this.rotation = Math.random() * Math.PI;
            this.alpha = 1;
        }
        update() {
            this.x += this.vx;
            this.y += this.vy;
            this.vy += 0.18;
            this.rotation += 0.12;
            this.alpha -= 0.025;
        }
        draw() {
            if (this.alpha <= 0) return;
            ctx.save();
            ctx.translate(this.x, this.y);
            ctx.rotate(this.rotation);
            ctx.fillStyle = `rgba(255, 223, 89, ${this.alpha})`;
            ctx.beginPath();
            for (let i = 0; i < 5; i++) {
                ctx.lineTo(Math.cos((18 + i * 72) * Math.PI / 180) * this.size,
                           -Math.sin((18 + i * 72) * Math.PI / 180) * this.size);
                ctx.lineTo(Math.cos((54 + i * 72) * Math.PI / 180) * (this.size * 0.45),
                           -Math.sin((54 + i * 72) * Math.PI / 180) * (this.size * 0.45));
            }
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        }
    }

    function dispararPolvaredaImpacto() {
        const impactX = Math.min(width * 0.24, 280);
        const impactY = height * 0.48;

        // Onda expansiva de polvo desde la montaña hacia el centro
        for (let i = 0; i < 42; i++) {
            dustClouds.push(new DustParticle(impactX, impactY, false));
        }

        // Nube densa en el centro donde aparecerá el login
        setTimeout(() => {
            for (let i = 0; i < 36; i++) {
                dustClouds.push(new DustParticle(width * 0.5, height * 0.5, true));
            }
        }, 160);

        // Estrellas caricaturescas del golpe
        for (let i = 0; i < 9; i++) {
            impactStars.push(new ImpactStar(impactX, impactY));
        }
    }

    for (let i = 0; i < 40; i++) {
        fireflies.push(new Firefly());
    }

    function animateCanvas() {
        ctx.clearRect(0, 0, width, height);

        fireflies.forEach(f => {
            f.update();
            f.draw();
        });

        for (let i = dustClouds.length - 1; i >= 0; i--) {
            dustClouds[i].update();
            dustClouds[i].draw();
            if (dustClouds[i].alpha <= 0) dustClouds.splice(i, 1);
        }

        for (let i = impactStars.length - 1; i >= 0; i--) {
            impactStars[i].update();
            impactStars[i].draw();
            if (impactStars[i].alpha <= 0) impactStars.splice(i, 1);
        }

        requestAnimationFrame(animateCanvas);
    }

    animateCanvas();

    // 3. Secuencia cinematográfica del mono chocando en la montaña
    let introTimers = [];

    function ejecutarIntroSelva() {
        // Limpiar temporizadores si se pulsa repetir
        introTimers.forEach(id => clearTimeout(id));
        introTimers = [];

        // Reiniciar estados visuales
        loginCard.classList.remove('card-emerge', 'shake');
        loginCard.classList.add('card-hidden-intro');
        monkeySwing.classList.remove('play-monkey-crash');
        templeMountain.classList.remove('mountain-hit');
        void monkeySwing.offsetWidth; // Forzar reflow

        // Paso 1: El mono entra balanceándose en liana
        monkeySwing.classList.add('play-monkey-crash');

        // Paso 2 (1.05s): Impacto contra la montaña -> temblor + polvareda
        introTimers.push(setTimeout(() => {
            templeMountain.classList.add('mountain-hit');
            dispararPolvaredaImpacto();
        }, 1050));

        // Paso 3 (1.35s): Emerge el login desde entre la nube de polvo
        introTimers.push(setTimeout(() => {
            loginCard.classList.remove('card-hidden-intro');
            loginCard.classList.add('card-emerge');
        }, 1350));
    }

    // Comprobar sesión activa o iniciar intro
    const sesionActiva = sessionStorage.getItem('exploradorActivo');
    if (sesionActiva && USUARIOS_SELVA[sesionActiva]) {
        mostrarBienvenida(USUARIOS_SELVA[sesionActiva]);
    } else {
        ejecutarIntroSelva();
    }

    btnReplayIntro.addEventListener('click', ejecutarIntroSelva);

    // 4. Lógica de validación del formulario
    togglePassword.addEventListener('click', () => {
        const esPassword = inputClave.type === 'password';
        inputClave.type = esPassword ? 'text' : 'password';
        togglePassword.textContent = esPassword ? '🙈' : '👁️';
    });

    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const userVal = inputUsuario.value.trim().toLowerCase();
        const passVal = inputClave.value.trim();

        loginCard.classList.remove('shake');
        void loginCard.offsetWidth;

        if (!userVal || !passVal) {
            mostrarError('⚠️ Debes ingresar tu nombre de explorador y tu clave.');
            return;
        }

        const cuenta = USUARIOS_SELVA[userVal];

        if (cuenta && cuenta.clave === passVal) {
            mensajeEstado.className = 'status-message status-success';
            mensajeEstado.textContent = '✨ ¡Puertas abiertas! Entrando...';
            sessionStorage.setItem('exploradorActivo', userVal);

            setTimeout(() => {
                mostrarBienvenida(cuenta);
            }, 650);
        } else {
            mostrarError('🐍 Shere Khan bloquea el paso: credenciales incorrectas.');
            inputClave.value = '';
            inputClave.focus();
        }
    });

    function mostrarError(texto) {
        mensajeEstado.className = 'status-message status-error';
        mensajeEstado.textContent = texto;
        loginCard.classList.add('shake');
    }

    function mostrarBienvenida(datosUsuario) {
        loginCard.classList.add('hidden');
        welcomePanel.classList.remove('hidden');
        welcomeTitle.textContent = `¡Hola, ${datosUsuario.nombre}!`;
        welcomeText.textContent = datosUsuario.mensaje;
    }

    btnSalir.addEventListener('click', () => {
        sessionStorage.removeItem('exploradorActivo');
        loginForm.reset();
        mensajeEstado.textContent = '';
        welcomePanel.classList.add('hidden');
        loginCard.classList.remove('hidden');
        ejecutarIntroSelva();
    });
});