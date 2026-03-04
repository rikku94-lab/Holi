const canvas = document.getElementById('particleCanvas');
const ctx = canvas.getContext('2d');
const card = document.getElementById('holiCard');
const spreadBtn = document.getElementById('spreadBtn');
const music = document.getElementById('bgMusic');

let particles = [];
let width, height;

// --- Resize System ---
function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

// --- Particle Class ---
class Particle {
    constructor(x, y, color, size, speedX, speedY) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.size = size;
        this.baseSize = size;
        this.speedX = speedX;
        this.speedY = speedY;
        this.gravity = 0.1;
        this.friction = 0.98;
        this.opacity = 1;
        this.life = 100;
    }

    update() {
        this.speedY += this.gravity;
        this.speedX *= this.friction;
        this.speedY *= this.friction;
        this.x += this.speedX;
        this.y += this.speedY;
        this.opacity -= 0.01;
        this.life--;
        this.size = this.baseSize * (this.life / 100);
    }

    draw() {
        ctx.save();
        ctx.globalAlpha = this.opacity;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

// --- Create Splash ---
function createSplash(x, y) {
    const colors = ['#ff00ff', '#ffeb3b', '#00e5ff', '#4caf50', '#ff9800', '#9c27b0'];
    const particleCount = 40;

    for (let i = 0; i < particleCount; i++) {
        const color = colors[Math.floor(Math.random() * colors.length)];
        const size = Math.random() * 15 + 5;
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 10 + 2;
        const speedX = Math.cos(angle) * speed;
        const speedY = Math.sin(angle) * speed;

        particles.push(new Particle(x, y, color, size, speedX, speedY));
    }
}

// --- 3D Card Parallax ---
document.addEventListener('mousemove', (e) => {
    const { clientX, clientY } = e;
    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2;

    const rotateX = (centerY - clientY) / 25;
    const rotateY = (clientX - centerX) / 25;

    card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;

    // Update background blobs slightly for parallax
    const blobs = document.querySelectorAll('.bg-blob');
    blobs.forEach((blob, index) => {
        const moveX = (clientX - centerX) * (0.01 + index * 0.01);
        const moveY = (clientY - centerY) * (0.01 + index * 0.01);
        blob.style.transform = `translate(${moveX}px, ${moveY}px)`;
    });
});

// --- Interaction ---
function handleInteraction(e) {
    const x = e.clientX || (e.touches && e.touches[0].clientX);
    const y = e.clientY || (e.touches && e.touches[0].clientY);

    if (x && y) {
        createSplash(x, y);

        // Play music on first interaction (Browser policy)
        if (music.paused) {
            music.play().catch(err => console.log("Audio play blocked: " + err));
        }
    }
}

window.addEventListener('mousedown', handleInteraction);
window.addEventListener('touchstart', (e) => {
    // Prevent default to avoid double triggers (click + touch)
    handleInteraction(e);
}, { passive: false });

spreadBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2;

    // Create multiple splashes around the screen
    for (let i = 0; i < 5; i++) {
        setTimeout(() => {
            const rx = Math.random() * window.innerWidth;
            const ry = Math.random() * window.innerHeight;
            createSplash(rx, ry);
        }, i * 200);
    }

    // Button pulse effect
    spreadBtn.style.transform = 'scale(0.9)';
    setTimeout(() => spreadBtn.style.transform = 'scale(1.1)', 100);
});

// --- Dynamic Wishes ---
const wishes = [
    "Wishing you a colorful and joyful Holi!",
    "May your life be filled with vibrant colors!",
    "Happy Holi! Stay blessed and keep smiling!",
    "May this Holi bring happiness and success!",
    "Enjoy the festival of colors with love and joy!"
];

const colors = ['#ff00ff', '#ffeb3b', '#00e5ff', '#4caf50', '#ff9800', '#9c27b0'];
const wishElement = document.getElementById('dynamicWish');
let wishIndex = 0;

function updateWish() {
    wishElement.classList.add('fade-out');

    setTimeout(() => {
        wishIndex = (wishIndex + 1) % wishes.length;
        wishElement.textContent = wishes[wishIndex];

        // Random color for each wish
        const randomColor = colors[Math.floor(Math.random() * colors.length)];
        wishElement.style.color = randomColor;

        wishElement.classList.remove('fade-out');
        wishElement.classList.add('fade-in');

        setTimeout(() => {
            wishElement.classList.remove('fade-in');
        }, 500);
    }, 500);
}

setInterval(updateWish, 3000);

// --- Animation Loop ---
function animate() {
    ctx.clearRect(0, 0, width, height);

    particles = particles.filter(p => p.life > 0);
    particles.forEach(p => {
        p.update();
        p.draw();
    });

    requestAnimationFrame(animate);
}

animate();

// --- Initial Setup ---
if (wishElement) {
    wishElement.style.color = colors[0];
}
