/* ================================================
   PORTFOLIO JAVASCRIPT — Ajay J
   Particle system, typing effect, scroll reveals,
   3D tilt cards, counter animation, custom cursor,
   mobile menu, project filters
   ================================================ */

document.addEventListener('DOMContentLoaded', () => {
  // ---- LOADER ----
  const loader = document.getElementById('loader');
  setTimeout(() => loader.classList.add('hidden'), 1500);

  // ---- CUSTOM CURSOR ----
  const cursor = document.getElementById('cursor');
  const follower = document.getElementById('cursorFollower');
  let mouseX = 0, mouseY = 0, followerX = 0, followerY = 0;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursor.style.left = mouseX - 4 + 'px';
    cursor.style.top = mouseY - 4 + 'px';
  });

  function animateCursor() {
    followerX += (mouseX - followerX - 18) * 0.12;
    followerY += (mouseY - followerY - 18) * 0.12;
    follower.style.left = followerX + 'px';
    follower.style.top = followerY + 'px';
    requestAnimationFrame(animateCursor);
  }
  animateCursor();

  // Magnetic hover for buttons/links
  document.querySelectorAll('.magnetic').forEach(el => {
    el.addEventListener('mouseenter', () => {
      cursor.classList.add('active');
      follower.classList.add('active');
    });
    el.addEventListener('mouseleave', () => {
      cursor.classList.remove('active');
      follower.classList.remove('active');
    });
  });

  // ---- PARTICLE SYSTEM ----
  const canvas = document.getElementById('particleCanvas');
  const ctx = canvas.getContext('2d');
  let particles = [];
  const PARTICLE_COUNT = 80;

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  class Particle {
    constructor() { this.reset(); }
    reset() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.vx = (Math.random() - 0.5) * 0.4;
      this.vy = (Math.random() - 0.5) * 0.4;
      this.radius = Math.random() * 2 + 0.5;
      this.opacity = Math.random() * 0.4 + 0.1;
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
      if (this.y < 0 || this.y > canvas.height) this.vy *= -1;
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0, 240, 255, ${this.opacity})`;
      ctx.fill();
    }
  }

  for (let i = 0; i < PARTICLE_COUNT; i++) particles.push(new Particle());

  function drawLines() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(0, 240, 255, ${0.06 * (1 - dist / 120)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
  }

  // Mouse interaction with particles
  let pmouseX = 0, pmouseY = 0;
  document.addEventListener('mousemove', (e) => { pmouseX = e.clientX; pmouseY = e.clientY; });

  function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      const dx = p.x - pmouseX;
      const dy = p.y - pmouseY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 100) {
        p.x += dx * 0.01;
        p.y += dy * 0.01;
      }
      p.update();
      p.draw();
    });
    drawLines();
    requestAnimationFrame(animateParticles);
  }
  animateParticles();

  // ---- TYPING EFFECT ----
  const roles = ['AI & ML Engineer', 'Full-Stack Developer', 'Problem Solver'];
  const typingEl = document.getElementById('typingText');
  let roleIdx = 0, charIdx = 0, isDeleting = false;

  function typeEffect() {
    const current = roles[roleIdx];
    if (isDeleting) {
      typingEl.textContent = current.substring(0, charIdx--);
      if (charIdx < 0) { isDeleting = false; roleIdx = (roleIdx + 1) % roles.length; }
    } else {
      typingEl.textContent = current.substring(0, charIdx++);
      if (charIdx > current.length) { isDeleting = true; setTimeout(typeEffect, 1500); return; }
    }
    setTimeout(typeEffect, isDeleting ? 40 : 80);
  }
  setTimeout(typeEffect, 2000);

  // ---- SCROLL REVEAL (IntersectionObserver) ----
  const revealEls = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, idx) => {
      if (entry.isIntersecting) {
        setTimeout(() => entry.target.classList.add('revealed'), idx * 100);
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -50px 0px' });
  revealEls.forEach(el => revealObserver.observe(el));

  // ---- SIDE NAV HIGHLIGHTING ----
  const sections = document.querySelectorAll('.section');
  const sideNavDots = document.querySelectorAll('.side-nav-dot');
  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        sideNavDots.forEach(d => d.classList.remove('active'));
        const dot = document.querySelector(`.side-nav-dot[data-section="${entry.target.id}"]`);
        if (dot) dot.classList.add('active');
      }
    });
  }, { threshold: 0.4 });
  sections.forEach(s => navObserver.observe(s));

  // ---- COUNTER ANIMATION ----
  const statNumbers = document.querySelectorAll('.stat-number');
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.getAttribute('data-target'));
        let count = 0;
        const duration = 2000;
        const step = target / (duration / 16);
        const counter = setInterval(() => {
          count += step;
          if (count >= target) { count = target; clearInterval(counter); }
          el.textContent = Math.floor(count);
        }, 16);
        counterObserver.unobserve(el);
      }
    });
  }, { threshold: 0.5 });
  statNumbers.forEach(el => counterObserver.observe(el));

  // ---- SKILLS ORBIT (JS-driven positioning + rotation) ----
  function positionOrbitNodes(ring, radius) {
    const nodes = ring.querySelectorAll('.skill-node');
    const ringRect = ring.getBoundingClientRect();
    const cx = ring.offsetWidth / 2;
    const cy = ring.offsetHeight / 2;
    nodes.forEach(node => {
      const baseAngle = parseFloat(getComputedStyle(node).getPropertyValue('--angle'));
      const rad = (baseAngle * Math.PI) / 180;
      const x = cx + radius * Math.cos(rad) - 28; // 24 = half of 48px node
      const y = cy + radius * Math.sin(rad) - 28;
      node.style.left = x + 'px';
      node.style.top = y + 'px';
      node.dataset.baseAngle = baseAngle;
    });
  }

  function animateOrbit(ring, radius, duration, direction) {
    const nodes = ring.querySelectorAll('.skill-node');
    const cx = ring.offsetWidth / 2;
    const cy = ring.offsetHeight / 2;
    const startTime = performance.now();

    function easeInOutCubic(t) {
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    function tick(now) {
      const elapsed = now - startTime;
      const rawProgress = Math.min(elapsed / duration, 1);
      const progress = easeInOutCubic(rawProgress);
      const sweep = direction * 360 * progress;

      nodes.forEach(node => {
        const baseAngle = parseFloat(node.dataset.baseAngle);
        const currentAngle = baseAngle + sweep;
        const rad = (currentAngle * Math.PI) / 180;
        const x = cx + radius * Math.cos(rad) - 28;
        const y = cy + radius * Math.sin(rad) - 28;
        node.style.left = x + 'px';
        node.style.top = y + 'px';
        // Counter-rotate the icon text so it stays upright
        node.querySelector('.skill-icon').style.transform = `rotate(0deg)`;
      });

      if (rawProgress < 1) {
        requestAnimationFrame(tick);
      }
    }
    requestAnimationFrame(tick);
  }

  // Position nodes initially
  const ring1 = document.getElementById('ring1');
  const ring2 = document.getElementById('ring2');
  if (ring1 && ring2) {
    const r1Radius = ring1.offsetWidth / 2;
    const r2Radius = ring2.offsetWidth / 2;
    positionOrbitNodes(ring1, r1Radius);
    positionOrbitNodes(ring2, r2Radius);

    // Trigger one revolution on scroll
    const orbitEl = document.getElementById('skillsOrbit');
    const orbitObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          setTimeout(() => {
            animateOrbit(ring1, r1Radius, 3000, 1);  // Inner ring: 3s clockwise
            animateOrbit(ring2, r2Radius, 4000, -1); // Outer ring: 4s counter-clockwise
          }, 500);
          orbitObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });
    orbitObserver.observe(orbitEl);
  }

  // ---- CIRCULAR PROGRESS RINGS ----
  const ringCards = document.querySelectorAll('.ring-card');
  const circumference = 2 * Math.PI * 52; // r=52 => ~326.73
  const ringObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const progress = entry.target.querySelector('.ring-progress');
        const valueEl = entry.target.querySelector('.ring-value');
        const percent = parseInt(progress.getAttribute('data-percent'));
        const offset = circumference * (1 - percent / 100);

        // Set the offset as a CSS variable and trigger animation
        progress.style.setProperty('--ring-offset', offset);
        progress.classList.add('animated');

        // Count up the percentage number
        let count = 0;
        const duration = 1800;
        const step = percent / (duration / 16);
        const counter = setInterval(() => {
          count += step;
          if (count >= percent) { count = percent; clearInterval(counter); }
          valueEl.textContent = Math.floor(count) + '%';
        }, 16);

        ringObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });
  ringCards.forEach(el => ringObserver.observe(el));

  // ---- 3D TILT CARDS ----
  document.querySelectorAll('.tilt-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = (y - centerY) / 15;
      const rotateY = (centerX - x) / 15;
      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-8px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateY(0)';
    });
  });

  // ---- PROJECT FILTERS ----
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.getAttribute('data-filter');
      projectCards.forEach(card => {
        if (filter === 'all' || card.getAttribute('data-category') === filter) {
          card.classList.remove('hidden');
          card.style.animation = 'fadeInCard 0.4s ease forwards';
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });

  // ---- HAMBURGER MENU ----
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    mobileMenu.classList.toggle('active');
  });
  document.querySelectorAll('.mobile-link').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('active');
      mobileMenu.classList.remove('active');
    });
  });

  // ---- CONTACT FORM (Formspree) ----
  const form = document.getElementById('contactForm');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = document.getElementById('submitBtn');
    btn.innerHTML = '<span>Sending...</span>';
    btn.disabled = true;

    fetch(form.action, {
      method: 'POST',
      body: new FormData(form),
      headers: { 'Accept': 'application/json' }
    }).then(response => {
      if (response.ok) {
        btn.innerHTML = '<span>✓ Message Sent!</span>';
        btn.style.background = 'linear-gradient(135deg, #10b981, #059669)';
        form.reset();
      } else {
        btn.innerHTML = '<span>✗ Failed, try again</span>';
        btn.style.background = 'linear-gradient(135deg, #ef4444, #dc2626)';
      }
      btn.disabled = false;
      setTimeout(() => {
        btn.innerHTML = '<span>Send Message</span>';
        btn.style.background = '';
      }, 3000);
    }).catch(() => {
      btn.innerHTML = '<span>✗ Network error</span>';
      btn.style.background = 'linear-gradient(135deg, #ef4444, #dc2626)';
      btn.disabled = false;
      setTimeout(() => {
        btn.innerHTML = '<span>Send Message</span>';
        btn.style.background = '';
      }, 3000);
    });
  });

  // ---- SMOOTH SCROLL for nav ----
  document.querySelectorAll('.side-nav-dot, .mobile-link, a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (href && href.startsWith('#')) {
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  // ---- PARALLAX on hero shapes ----
  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    document.querySelectorAll('.shape').forEach((shape, i) => {
      const speed = 0.03 * (i + 1);
      shape.style.transform = `translateY(${scrollY * speed}px)`;
    });
  });
});

/* Fade-in keyframe for filtered projects */
const style = document.createElement('style');
style.textContent = `@keyframes fadeInCard { from { opacity: 0; transform: scale(0.9); } to { opacity: 1; transform: scale(1); } }`;
document.head.appendChild(style);
