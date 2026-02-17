// ============ SPEED LINES GENERATOR ============
function createSpeedLines() {
  const container = document.getElementById('speedLines');
  const count = 18;
  for (let i = 0; i < count; i++) {
    const line = document.createElement('div');
    line.className = 'speed-line';
    const top = 10 + Math.random() * 70;
    const width = 60 + Math.random() * 140;
    const delay = Math.random() * 1.5;
    const dur = 0.35 + Math.random() * 0.5;
    line.style.cssText = `
      top: ${top}%;
      width: ${width}px;
      animation-duration: ${dur}s;
      animation-delay: ${delay}s;
    `;
    container.appendChild(line);
  }
}
createSpeedLines();

// ============ COUNTER ANIMATION ============
function animateCounters() {
  const counters = document.querySelectorAll('.stat-num[data-target]');
  counters.forEach(el => {
    const target = parseInt(el.dataset.target);
    const dur = 1800;
    const start = performance.now();
    function step(now) {
      const progress = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(eased * target);
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target;
    }
    requestAnimationFrame(step);
  });
}

// Trigger counters when side panel enters viewport
const observer = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { animateCounters(); observer.disconnect(); } });
}, { threshold: 0.3 });
const sidePanel = document.querySelector('.side-panel');
if (sidePanel) observer.observe(sidePanel);

// ============ FORM INPUT FOCUS EFFECTS ============
document.querySelectorAll('.input-group input, .input-group select').forEach(input => {
  input.addEventListener('focus', () => {
    input.parentElement.querySelector('.input-line').style.width = '100%';
  });
  input.addEventListener('blur', () => {
    if (!input.value) {
      input.parentElement.querySelector('.input-line').style.width = '0';
    }
  });
});

// ============ FORM SUBMIT ============
const form = document.getElementById('raceForm');
const submitBtn = document.getElementById('submitBtn');
const successOverlay = document.getElementById('successOverlay');

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  // Basic validation highlight
  let valid = true;
  form.querySelectorAll('[required]').forEach(field => {
    if (!field.value.trim()) {
      valid = false;
      field.style.borderColor = '#ff3c00';
      field.style.boxShadow = '0 0 0 3px rgba(255,60,0,0.22)';
      setTimeout(() => {
        field.style.borderColor = '';
        field.style.boxShadow = '';
      }, 1800);
    }
  });

  if (!valid) {
    submitBtn.classList.add('shake');
    setTimeout(() => submitBtn.classList.remove('shake'), 500);
    return;
  }

  // Simulate submission
  submitBtn.querySelector('.btn-text').textContent = 'LAUNCHING...';
  submitBtn.disabled = true;

  // Turbo-charge bike animation
  const bike = document.getElementById('bike');
  bike.style.filter = 'drop-shadow(0 0 24px #ff3c00) drop-shadow(0 0 8px #ffd000)';

  await new Promise(r => setTimeout(r, 1600));

  successOverlay.classList.add('show');

  // Send to server
  try {
    const formData = Object.fromEntries(new FormData(form));
    await fetch('/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });
  } catch (err) {
    console.log('Server not available, demo mode.');
  }
});

// Shake animation via CSS injection
const style = document.createElement('style');
style.textContent = `
  .shake {
    animation: shakebtn 0.4s cubic-bezier(.36,.07,.19,.97) both;
  }
  @keyframes shakebtn {
    10%, 90% { transform: translateX(-3px); }
    20%, 80% { transform: translateX(5px); }
    30%, 50%, 70% { transform: translateX(-5px); }
    40%, 60% { transform: translateX(5px); }
  }
`;
document.head.appendChild(style);