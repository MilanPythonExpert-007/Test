/* ============ SETUP ============ */
const progressBar = document.querySelector('#progressBar');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const revealItems = document.querySelectorAll('.reveal');

/* ============ SCROLL REVEAL ============ */
if ('IntersectionObserver' in window && !reducedMotion) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14, rootMargin: '0px 0px -35px 0px' });
  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add('visible'));
}

/* ============ SCROLL PROGRESS ============ */
let scrollQueued = false;
function updateScrollProgress() {
  const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;
  progressBar.style.width = `${Math.min(100, Math.max(0, progress * 100))}%`;
  scrollQueued = false;
}
window.addEventListener('scroll', () => {
  if (!scrollQueued) {
    window.requestAnimationFrame(updateScrollProgress);
    scrollQueued = true;
  }
}, { passive: true });
updateScrollProgress();

/* ============ SURPRISE GIFT ============ */
const giftButton = document.querySelector('#giftButton');
const giftArea = document.querySelector('.gift-area');
const surpriseNote = document.querySelector('#surpriseNote');

giftButton.addEventListener('click', () => {
  const isOpen = giftButton.getAttribute('aria-expanded') === 'true';
  giftButton.setAttribute('aria-expanded', String(!isOpen));
  giftArea.classList.toggle('is-open', !isOpen);
  surpriseNote.hidden = isOpen;
  giftButton.innerHTML = isOpen
    ? '<span class="button-icon">✳</span> Reveal Anjali\'s surprise <span class="button-arrow">↗</span>'
    : '<span class="button-icon">✓</span> Surprise revealed <span class="button-arrow">↗</span>';
  if (!isOpen) {
    launchConfetti({ amount: 95, originX: 0.74, originY: 0.59 });
    if (window.innerWidth < 680) {
      window.setTimeout(() => surpriseNote.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' }), 180);
    }
  }
});

/* ============ WISH ============ */
const wishButton = document.querySelector('#wishButton');
const wishStatus = document.querySelector('#wishStatus');
const wishButtonText = document.querySelector('#wishButtonText');

wishButton.addEventListener('click', () => {
  if (wishButton.disabled) return;
  wishButton.disabled = true;
  wishButtonText.textContent = 'Wish sent to the universe';
  wishStatus.textContent = 'Candle blown out, Anjali. Birthday magic officially in motion. ✨';
  document.body.classList.add('wish-made');
  launchConfetti({ amount: 190, originX: 0.5, originY: 0.78 });
});

/* ============ PHOTO LIGHTBOX ============ */
const lightbox = document.querySelector('#lightbox');
const lightboxImg = document.querySelector('#lightboxImg');
const lightboxCaption = document.querySelector('#lightboxCaption');
const lightboxClose = document.querySelector('.lightbox-close');
const polaroids = document.querySelectorAll('.polaroid');

function openLightbox(src, caption) {
  lightboxImg.src = src;
  lightboxImg.alt = caption || 'Anjali';
  lightboxCaption.textContent = caption || '';
  lightbox.hidden = false;
  document.body.style.overflow = 'hidden';
  lightboxClose.focus();
}
function closeLightbox() {
  lightbox.hidden = true;
  document.body.style.overflow = '';
  lightboxImg.src = '';
}
polaroids.forEach((el) => {
  el.addEventListener('click', () => openLightbox(el.dataset.photo, el.dataset.caption));
});
lightboxClose.addEventListener('click', closeLightbox);
lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !lightbox.hidden) closeLightbox();
});

/* ============ CONFETTI ============ */
const confettiCanvas = document.querySelector('#confettiCanvas');
const confettiContext = confettiCanvas.getContext('2d');
const confettiColors = ['#d8f260', '#ff5a77', '#ffe76b', '#c7b8ff', '#ffb493', '#ffffff'];
let activeConfetti = [];
let confettiFrame = 0;
let canvasWidth = 0;
let canvasHeight = 0;

function sizeCanvas() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvasWidth = window.innerWidth;
  canvasHeight = window.innerHeight;
  confettiCanvas.width = Math.round(canvasWidth * ratio);
  confettiCanvas.height = Math.round(canvasHeight * ratio);
  confettiContext.setTransform(ratio, 0, 0, ratio, 0, 0);
}
sizeCanvas();
window.addEventListener('resize', sizeCanvas, { passive: true });
window.addEventListener('orientationchange', () => setTimeout(sizeCanvas, 150), { passive: true });

function paintConfetti() {
  confettiContext.clearRect(0, 0, canvasWidth, canvasHeight);
  activeConfetti = activeConfetti.filter((piece) => piece.life > 0 && piece.y < canvasHeight + 24);
  activeConfetti.forEach((piece) => {
    piece.x += piece.vx;
    piece.y += piece.vy;
    piece.vy += 0.11;
    piece.rotation += piece.spin;
    piece.life -= 1;
    confettiContext.save();
    confettiContext.translate(piece.x, piece.y);
    confettiContext.rotate(piece.rotation);
    confettiContext.globalAlpha = Math.min(1, piece.life / 22);
    confettiContext.fillStyle = piece.color;
    if (piece.shape === 'circle') {
      confettiContext.beginPath();
      confettiContext.arc(0, 0, piece.size * 0.48, 0, Math.PI * 2);
      confettiContext.fill();
    } else if (piece.shape === 'triangle') {
      confettiContext.beginPath();
      confettiContext.moveTo(0, -piece.size * 0.7);
      confettiContext.lineTo(piece.size * 0.65, piece.size * 0.6);
      confettiContext.lineTo(-piece.size * 0.65, piece.size * 0.6);
      confettiContext.closePath();
      confettiContext.fill();
    } else {
      confettiContext.fillRect(-piece.size / 2, -piece.size / 2, piece.size, piece.size * 0.62);
    }
    confettiContext.restore();
  });
  if (activeConfetti.length) {
    confettiFrame = window.requestAnimationFrame(paintConfetti);
  } else {
    confettiContext.clearRect(0, 0, canvasWidth, canvasHeight);
    confettiFrame = 0;
  }
}

function launchConfetti({ amount, originX, originY }) {
  if (reducedMotion) return;
  const centerX = canvasWidth * originX;
  const centerY = canvasHeight * originY;
  for (let index = 0; index < amount; index += 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 3 + Math.random() * 8;
    activeConfetti.push({
      x: centerX + (Math.random() - 0.5) * 50,
      y: centerY + (Math.random() - 0.5) * 20,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 4,
      size: 5 + Math.random() * 8,
      rotation: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 0.24,
      color: confettiColors[Math.floor(Math.random() * confettiColors.length)],
      shape: ['rect', 'circle', 'triangle'][Math.floor(Math.random() * 3)],
      life: 75 + Math.random() * 38,
    });
  }
  if (!confettiFrame) confettiFrame = window.requestAnimationFrame(paintConfetti);
}