/* ==========================================================================
   INTERACTIVE PORTFOLIO ENGINE - PRANAV SURESH
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // --- ELEMENTS ---
  const cursorGlow = document.getElementById('cursor-glow');
  const particleCanvas = document.getElementById('particle-canvas');
  const themeBtn = document.getElementById('theme-btn');
  const themeDropdown = document.getElementById('theme-dropdown');
  const themeOptButtons = document.querySelectorAll('.theme-opt-btn');
  const menuToggle = document.getElementById('menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');
  const typingText = document.getElementById('typing-text');
  const filterButtons = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');
  const terminalInput = document.getElementById('terminal-input');
  const terminalOutput = document.getElementById('terminal-output');
  const terminalBody = document.getElementById('terminal-body');
  const contactForm = document.getElementById('portfolio-contact-form');
  const successAlert = document.getElementById('form-success-alert');
  const projectModal = document.getElementById('project-modal');
  const modalContentArea = document.getElementById('modal-content-area');

  // --- DATA: PROJECTS ---
  const projectDetails = {
    'outreach-agent': {
      title: 'Startup Outreach Agent',
      category: 'Tech & Automation',
      desc: 'An automated business development and partnerships outreach system targeting startup partnership roles, systematizing outreach pipelines across dozens of contacts to reduce manual administrative overhead.',
      bullets: [
        'Built a <strong>5-step automated BD outreach agent</strong> targeting startup roles, reducing manual prospecting time significantly.',
        'Integrated <strong>Gumloop automation</strong> to trigger personalized email sequences matching contact stages.',
        'Optimized pipeline sequencing to improve tracking of reply rates and cut outreach preparation down by estimated hours.',
        'Leveraged JavaScript and API interfaces to sync contacts dynamically across platforms.'
      ],
      tech: ['Gumloop', 'JavaScript', 'HTML5/CSS3', 'REST APIs', 'Email Sequencing'],
      liveLink: '',
      codeLink: ''
    },
    'outreach-crm': {
      title: 'Outreach CRM Tool',
      category: 'Tech & Automation',
      desc: 'A customized personal Customer Relationship Management (CRM) application built to track and optimize active BD outreach and internship recruitment campaigns.',
      bullets: [
        'Built a custom client dashboard managing <strong>50+ active startup and internship contacts</strong>.',
        'Engineered features for <strong>status tracking, notes logging, and advanced contact filtering</strong>.',
        'Shipped v2 updating performance with <strong>bulk-status updates and custom tag filters</strong> based on actual outreach feedback.',
        'Estimated daily tracking overhead reduction of <strong>40%</strong> for active marketing and sales prospecting cycles.'
      ],
      tech: ['HTML5', 'CSS3', 'JavaScript', 'JSON Data Structures', 'LocalStorage', 'CRM Architectures'],
      liveLink: '',
      codeLink: ''
    },
    'worldcup-predictor': {
      title: 'World Cup 2026 Bracket Challenge',
      category: 'Interactive Application',
      desc: 'A premium, responsive, and highly interactive prediction web app designed for the expanded 48-team FIFA World Cup 2026. Allows users to simulate group outcomes, manage wildcards, and construct full knockout brackets.',
      bullets: [
        'Supports ranking group stage standings with immediate updates using visual arrow keys.',
        'Implements the <strong>complex 2026 tournament structure</strong>, featuring automatic advancement of top-2 teams and a dedicated third-place wildcard pool selector for the final 8 slots.',
        'Constructs a fully interactive, responsive knockout tree spanning Round of 32 all the way to the Finals.',
        'Provides a shareable summary and podium simulation, integrated with custom confetti alerts.'
      ],
      tech: ['HTML5', 'CSS3', 'JavaScript', 'Canvas Confetti', 'Responsive Flex layouts'],
      liveLink: 'projects/worldcup/index.html',
      codeLink: ''
    }
  };

  // --- 1. MOUSE FOLLOW GLOW EFFECT ---
  let mouseX = 0, mouseY = 0;
  let glowX = 0, glowY = 0;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  // Smooth ease-out animation for the follower glow
  function updateGlowPosition() {
    const dx = mouseX - glowX;
    const dy = mouseY - glowY;
    glowX += dx * 0.15;
    glowY += dy * 0.15;

    if (cursorGlow) {
      cursorGlow.style.left = `${glowX}px`;
      cursorGlow.style.top = `${glowY}px`;
    }
    requestAnimationFrame(updateGlowPosition);
  }
  updateGlowPosition();

  // --- 2. PARTICLE BACKGROUND CANVAS ---
  const ctx = particleCanvas.getContext('2d');
  let particles = [];
  let particleColor = '#00f2fe';
  let connectionColor = 'rgba(0, 242, 254, 0.05)';

  function resizeCanvas() {
    particleCanvas.width = window.innerWidth;
    particleCanvas.height = window.innerHeight;
    initParticles();
  }

  class Particle {
    constructor() {
      this.x = Math.random() * particleCanvas.width;
      this.y = Math.random() * particleCanvas.height;
      this.size = Math.random() * 2 + 1;
      this.speedX = (Math.random() - 0.5) * 0.6;
      this.speedY = (Math.random() - 0.5) * 0.6;
    }

    update() {
      this.x += this.speedX;
      this.y += this.speedY;

      // Wrap around bounds
      if (this.x < 0) this.x = particleCanvas.width;
      if (this.x > particleCanvas.width) this.x = 0;
      if (this.y < 0) this.y = particleCanvas.height;
      if (this.y > particleCanvas.height) this.y = 0;
    }

    draw() {
      ctx.fillStyle = particleColor;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function initParticles() {
    particles = [];
    // Adjust density based on screen resolution
    const density = Math.min(60, Math.floor((particleCanvas.width * particleCanvas.height) / 22000));
    for (let i = 0; i < density; i++) {
      particles.push(new Particle());
    }
  }

  function animateParticles() {
    ctx.clearRect(0, 0, particleCanvas.width, particleCanvas.height);
    
    // Draw connections first
    ctx.strokeStyle = connectionColor;
    ctx.lineWidth = 0.5;

    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 110) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }

      // Mouse interactive connection
      const mouseDx = particles[i].x - mouseX;
      const mouseDy = particles[i].y - mouseY;
      const mouseDist = Math.sqrt(mouseDx * mouseDx + mouseDy * mouseDy);
      if (mouseDist < 160) {
        ctx.strokeStyle = `rgba(${getRGBColorStr(particleColor)}, ${0.18 * (1 - mouseDist/160)})`;
        ctx.beginPath();
        ctx.moveTo(particles[i].x, particles[i].y);
        ctx.lineTo(mouseX, mouseY);
        ctx.stroke();
        ctx.strokeStyle = connectionColor; // Reset
      }

      particles[i].update();
      particles[i].draw();
    }
    requestAnimationFrame(animateParticles);
  }

  function getRGBColorStr(hex) {
    if (hex.startsWith('rgba')) {
      return '59, 130, 246'; // fallback default light mode
    }
    // Hex converter
    let c = hex.substring(1);
    if(c.length === 3) {
      c = c[0]+c[0] + c[1]+c[1] + c[2]+c[2];
    }
    const r = parseInt(c.substring(0, 2), 16);
    const g = parseInt(c.substring(2, 4), 16);
    const b = parseInt(c.substring(4, 6), 16);
    return `${r}, ${g}, ${b}`;
  }

  function updateColorsForTheme(theme) {
    if (theme === 'midnight') {
      particleColor = '#00f2fe';
      connectionColor = 'rgba(0, 242, 254, 0.05)';
    } else if (theme === 'cyberpunk') {
      particleColor = '#f59e0b';
      connectionColor = 'rgba(245, 158, 11, 0.05)';
    } else if (theme === 'emerald') {
      particleColor = '#10b981';
      connectionColor = 'rgba(16, 185, 129, 0.05)';
    } else if (theme === 'light') {
      particleColor = '#3b82f6';
      connectionColor = 'rgba(59, 130, 246, 0.05)';
    }
  }

  window.addEventListener('resize', resizeCanvas);

  // --- 3. THEME SELECTOR & DOCK MANAGER ---
  // Load saved theme or default
  const savedTheme = localStorage.getItem('pranav-portfolio-theme') || 'midnight';
  applyTheme(savedTheme);

  themeBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    themeDropdown.classList.toggle('show');
  });

  document.addEventListener('click', () => {
    themeDropdown.classList.remove('show');
  });

  themeOptButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const theme = btn.getAttribute('data-theme');
      applyTheme(theme);
      themeDropdown.classList.remove('show');
    });
  });

  function applyTheme(theme) {
    // Remove old classes
    document.body.className = '';
    document.body.classList.add(`theme-${theme}`);
    
    // Store setting
    localStorage.setItem('pranav-portfolio-theme', theme);
    
    // Toggle active dropdown items
    themeOptButtons.forEach(b => {
      if (b.getAttribute('data-theme') === theme) {
        b.classList.add('active');
      } else {
        b.classList.remove('active');
      }
    });

    // Update particle colors
    updateColorsForTheme(theme);
  }

  // Initializing canvas
  resizeCanvas();
  animateParticles();

  // --- 4. NAVIGATION & MOBILE BAR ---
  menuToggle.addEventListener('click', () => {
    menuToggle.classList.toggle('open');
    mobileNav.classList.toggle('show');
    document.body.style.overflow = mobileNav.classList.contains('show') ? 'hidden' : '';
  });

  mobileNavLinks.forEach(link => {
    link.addEventListener('click', () => {
      menuToggle.classList.remove('open');
      mobileNav.classList.remove('show');
      document.body.style.overflow = '';
    });
  });

  // Track active nav section based on scroll position
  const sections = document.querySelectorAll('section');
  const navLinks = document.querySelectorAll('.nav-link');

  window.addEventListener('scroll', () => {
    let currentSectionId = '';
    sections.forEach(sec => {
      const top = sec.offsetTop - 120;
      const height = sec.offsetHeight;
      if (window.scrollY >= top && window.scrollY < top + height) {
        currentSectionId = sec.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${currentSectionId}`) {
        link.classList.add('active');
      }
    });
  });

  // --- 5. DYNAMIC ROLES AUTO-TYPING FX ---
  const roles = [
    "Business Development Lead",
    "Automation Architect",
    "Marketing Manager",
    "Waterloo Blockchain Associate"
  ];
  let roleIdx = 0;
  let charIdx = 0;
  let isDeleting = false;
  let typeSpeed = 100;

  function typeWriter() {
    const currentRole = roles[roleIdx];
    
    if (isDeleting) {
      typingText.textContent = currentRole.substring(0, charIdx - 1);
      charIdx--;
      typeSpeed = 40; // delete faster
    } else {
      typingText.textContent = currentRole.substring(0, charIdx + 1);
      charIdx++;
      typeSpeed = 80; // type normal
    }

    if (!isDeleting && charIdx === currentRole.length) {
      isDeleting = true;
      typeSpeed = 2200; // Pause at end of text
    } else if (isDeleting && charIdx === 0) {
      isDeleting = false;
      roleIdx = (roleIdx + 1) % roles.length;
      typeSpeed = 400; // Pause before typing next role
    }

    setTimeout(typeWriter, typeSpeed);
  }
  setTimeout(typeWriter, 500);

  // --- 6. PROJECTS FILTER & DETAIL MODALS ---
  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      // Toggle active status
      filterButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      const filter = btn.getAttribute('data-filter');
      
      projectCards.forEach(card => {
        const cat = card.getAttribute('data-category');
        if (filter === 'all' || cat === filter) {
          card.style.display = 'flex';
          setTimeout(() => { card.style.opacity = '1'; card.style.transform = 'scale(1)'; }, 50);
        } else {
          card.style.opacity = '0';
          card.style.transform = 'scale(0.95)';
          setTimeout(() => { card.style.display = 'none'; }, 250);
        }
      });
    });
  });

  // Modal actions
  window.openProjectModal = function(projectId) {
    const data = projectDetails[projectId];
    if (!data) return;

    let actionHTML = '';
    if (data.liveLink) {
      actionHTML += `<a href="${data.liveLink}" target="_blank" class="btn-card-link">Launch Live Application <i class="fas fa-external-link-alt"></i></a>`;
    }
    
    let bulletPoints = '';
    data.bullets.forEach(bullet => {
      bulletPoints += `<li>${bullet}</li>`;
    });

    let badges = '';
    data.tech.forEach(tech => {
      badges += `<span>${tech}</span>`;
    });

    modalContentArea.innerHTML = `
      <div class="modal-header-section">
        <span class="modal-category">${data.category}</span>
        <h3 class="modal-title">${data.title}</h3>
      </div>
      <p class="modal-desc">${data.desc}</p>
      <div class="modal-section-title">Key Accomplishments & Features</div>
      <ul class="modal-bullets-list">
        ${bulletPoints}
      </ul>
      <div class="modal-tech-stack">
        <div class="modal-section-title">Technologies & Core Tools</div>
        <div class="modal-tech-badges">
          ${badges}
        </div>
      </div>
      <div class="modal-actions">
        ${actionHTML}
        <button class="btn-secondary-border" onclick="closeProjectModal()">Close Overlay</button>
      </div>
    `;

    projectModal.classList.add('show');
    document.body.style.overflow = 'hidden';
  };

  window.closeProjectModal = function() {
    projectModal.classList.remove('show');
    document.body.style.overflow = '';
  };

  window.closeProjectModalOnBg = function(e) {
    if (e.target === projectModal) {
      closeProjectModal();
    }
  };

  // Keyboard support: escape closes modal
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeProjectModal();
      themeDropdown.classList.remove('show');
    }
  });

  // --- 7. RETRO TERMINAL SHELL SIMULATOR ---
  window.focusTerminalInput = function() {
    terminalInput.focus();
  };

  terminalInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const command = terminalInput.value.trim();
      processCommand(command);
      terminalInput.value = '';
    }
  });

  function processCommand(rawCommand) {
    const cleanCommand = rawCommand.toLowerCase().split(' ');
    const cmd = cleanCommand[0];
    const arg = cleanCommand.slice(1).join(' ');

    // Echo command
    writeToTerminal(`pranav@laurier-bba:~$ ${rawCommand}`, 'term-line-input-echo');

    if (cmd === '') return;

    switch (cmd) {
      case 'help':
        writeToTerminal('Available commands:\n' +
          '  about       - Short professional introduction.\n' +
          '  experience  - View timeline details and roles.\n' +
          '  projects    - Show tech and business projects.\n' +
          '  skills      - Show graphical meters of core skills.\n' +
          '  theme [t]   - Switch color theme (midnight, cyberpunk, emerald, light).\n' +
          '  contact     - View digital channels and info.\n' +
          '  clear       - Clear the screen.\n' +
          '  help        - Display this menu.');
        break;

      case 'about':
        writeToTerminal('Pranav Suresh | Waterloo, ON\n' +
          'BBA student at Wilfrid Laurier University (Waterloo, ON)\n' +
          'Specializing in Business Development, Corporate Relations, Events Operations, and Tech Automations.\n' +
          'Pranav is a builder who leverages modern systems (Gumloop automation, HTML/CSS, basic Python) to solve organizational pain points and scale corporate partnerships.');
        break;

      case 'experience':
        writeToTerminal('Professional Roles:\n' +
          '----------------------------------------------------------\n' +
          '1. CaseHacks (Director of Corporate) | Dec 2025 - May 2026\n' +
          '   - Secured Scotiabank as headline sponsor ($5K prize pool).\n' +
          '   - Built a repeatable sponsorship outreach playbook.\n\n' +
          '2. Luminwell (Marketing Manager) | Jul 2025 - Apr 2026\n' +
          '   - Reached 5,000+ impressions via custom Canva/Figma campaigns.\n' +
          '   - Converted 75+ registrations across hosted events.\n\n' +
          '3. Business Design Laurier (First-Year Rep) | Oct 2025 - Apr 2026\n' +
          '   - Drove 50+ attendees per event via social marketing coordination.\n\n' +
          '4. Waterloo Blockchain (Event Associate) | Jan 2026 - Present\n' +
          '   - Managed on-site logistics for coinbase, domino\'s, etc.');
        break;

      case 'projects':
        writeToTerminal('Tech & BD Projects:\n' +
          '----------------------------------------------------------\n' +
          '• Startup Outreach Agent (2025)\n' +
          '  - 5-step automated BD outreach agent mapping startup roles.\n' +
          '  - Built using Javascript and Gumloop.\n\n' +
          '• Outreach CRM Tool (2025)\n' +
          '  - Custom CRM mapping 50+ contacts reducing daily tracking overhead by 40%.\n\n' +
          '• World Cup 2026 Bracket Challenge (2026)\n' +
          '  - Fully playable visual simulation for 48-team bracket challenge.');
        break;

      case 'skills':
        showTerminalSkills();
        break;

      case 'theme':
        if (!arg) {
          writeToTerminal('Please specify a theme name. E.g., "theme cyberpunk" or "theme midnight".\nOptions: midnight, cyberpunk, emerald, light');
        } else if (['midnight', 'cyberpunk', 'emerald', 'light'].includes(arg)) {
          applyTheme(arg);
          writeToTerminal(`Theme updated to '${arg}' successfully.`);
        } else {
          writeToTerminal(`Unknown theme: '${arg}'. Options are: midnight, cyberpunk, emerald, light`);
        }
        break;

      case 'contact':
        writeToTerminal('Contact Coordinates:\n' +
          '  Email:    pranavsuri829@gmail.com\n' +
          '  Phone:    519-259-2299\n' +
          '  LinkedIn: linkedin.com/in/pranavs-suresh\n' +
          '  Location: Waterloo, ON, Canada');
        break;

      case 'clear':
        terminalOutput.innerHTML = '';
        break;

      default:
        writeToTerminal(`Command not found: '${cmd}'. Type 'help' for available command strings.`, 'text-accent');
        break;
    }
  }

  function writeToTerminal(text, className = '') {
    const line = document.createElement('div');
    line.className = `term-line ${className}`;
    line.textContent = text;
    terminalOutput.appendChild(line);
    
    // Keep scrollbar pinned to bottom
    terminalBody.scrollTop = terminalBody.scrollHeight;
  }

  function showTerminalSkills() {
    const skillsList = [
      { name: 'Sponsorship Prospecting', level: 90 },
      { name: 'Cold Outreach & Sales', level: 85 },
      { name: 'Event Operations', level: 80 },
      { name: 'Gumloop Automation', level: 80 },
      { name: 'HTML / CSS', level: 85 },
      { name: 'Figma / Canva (Design)', level: 80 },
      { name: 'Excel & Apollo.io', level: 75 },
      { name: 'Python (Fundamentals)', level: 60 }
    ];

    writeToTerminal('Core Capabilities & Competencies:');
    writeToTerminal('----------------------------------------------------------');
    
    skillsList.forEach(s => {
      const dotsCount = Math.round(s.level / 5);
      const bars = '='.repeat(dotsCount) + '-'.repeat(20 - dotsCount);
      const paddedName = s.name.padEnd(26, ' ');
      writeToTerminal(`${paddedName} [${bars}] ${s.level}%`);
    });
  }

  // --- 8. CONTACT FORM VALIDATION & CONFETTI FX ---
  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const submitBtn = document.getElementById('form-submit-btn');
      const originalText = submitBtn.innerHTML;
      
      // Visual feedback
      submitBtn.innerHTML = '<span>Sending Message...</span> <i class="fas fa-circle-notch fa-spin"></i>';
      submitBtn.disabled = true;

      const formData = new FormData(contactForm);
      const accessKey = formData.get('access_key');

      // If they haven't configured a real key, use mock submission behavior
      if (accessKey === 'YOUR_ACCESS_KEY_HERE') {
        console.warn('Portfolio Contact Form: Using mock submit because YOUR_ACCESS_KEY_HERE placeholder has not been replaced.');
        setTimeout(() => {
          submitBtn.innerHTML = originalText;
          submitBtn.disabled = false;
          successAlert.classList.add('show');
          triggerConfettiBlast();
          contactForm.reset();
        }, 1200);
        return;
      }

      try {
        const response = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          body: formData
        });
        const result = await response.json();
        
        if (result.success) {
          successAlert.classList.add('show');
          triggerConfettiBlast();
          contactForm.reset();
        } else {
          alert('Submission failed: ' + (result.message || 'Unknown error'));
        }
      } catch (error) {
        console.error('Error submitting form:', error);
        alert('An error occurred. Please try again.');
      } finally {
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
      }
    });
  }

  window.closeFormAlert = function() {
    successAlert.classList.remove('show');
  };

  function triggerConfettiBlast() {
    // 3 continuous bursts
    const duration = 2.5 * 1000;
    const end = Date.now() + duration;

    (function frame() {
      confetti({
        particleCount: 4,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: [particleColor, '#ffffff', '#a855f7']
      });
      confetti({
        particleCount: 4,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: [particleColor, '#ffffff', '#a855f7']
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    }());
  }

  // --- 9. INTERSECTION OBSERVER FOR SCROLL REVEALS ---
  const revealCallback = (entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('scroll-active');
        // Stop observing once active
        observer.unobserve(entry.target);
      }
    });
  };

  const revealObserver = new IntersectionObserver(revealCallback, {
    root: null,
    threshold: 0.12, // Element is 12% visible
    rootMargin: '0px 0px -50px 0px'
  });

  const scrollRevealElements = document.querySelectorAll('.scroll-reveal');
  scrollRevealElements.forEach(el => {
    revealObserver.observe(el);
  });
    // --- 10. Q&A SANDBOX ---
    const qaInput = document.getElementById('chat-input');
    const qaSendBtn = document.getElementById('chat-submit');
    const qaHistory = document.getElementById('chat-history');

    // Initial greeting
    setTimeout(() => {
      addChatMessage("Hey there! Ask me any question about Pranav (e.g. his education, skills, location, experience, or projects)!", false);
    }, 1000);

    // Simple knowledge base based on resume data
    const knowledgeBase = {
      name: "Pranav Suresh",
      location: "Waterloo, ON, Canada (Laurier BBA)",
      email: "pranavsuri829@gmail.com",
      phone: "519-259-2299",
      linkedin: "linkedin.com/in/pranavs-suresh",
      education: "Bachelor of Business Administration (BBA) at Wilfrid Laurier University (Sep 2025 – Present). Coursework includes BU111 (Business Environment), BU127 (Accounting), EC120/140 (Economics). Previously Guelph Collegiate Vocational Institute (90% average, Homelife & Burnett Scholarship).",
      skills: "Sponsorship Prospecting, Cold Outreach & Sales, Event Operations & Logistics, Gumloop (Workflow Automation), HTML/CSS, Figma/Canva, Excel & Apollo.io, and Python.",
      experience: "Director of Corporate at CaseHacks (secured Scotiabank for $5K prize pool), Marketing Manager at Luminwell (30% engagement lift), First-Year Rep at Business Design Laurier (50+ attendees/session), and Event Associate at Waterloo Blockchain.",
      projects: "1. Startup Outreach Agent (using Gumloop and JS for automations)\n2. Personal Outreach CRM (tracks 50+ contacts, saving 40% daily overhead)\n3. World Cup 2026 Bracket Challenge (fully interactive visual prediction challenge).",
      blockchain: "Pranav is an Event Associate at Waterloo Blockchain, managing sponsor relations and logistics for events with major entities like Coinbase.",
      casehacks: "Pranav is the Director of Corporate at CaseHacks, securing headline sponsors like Scotiabank and structuring repeatable playbooks."
    };

    function answerQuestion(question) {
      const q = question.toLowerCase();
      
      // Greetings
      if (q.match(/\b(hi|hello|hey|yo|greetings)\b/)) {
        return "Hey! How's it going? Ask me something about Pranav's experience, skills, or projects.";
      }
      
      // Specific Q&A matching
      if (q.includes('name') || q.includes('who are you')) return `This portfolio belongs to ${knowledgeBase.name}.`;
      if (q.includes('where') || q.includes('location') || q.includes('live')) return `Pranav is based in ${knowledgeBase.location}.`;
      if (q.includes('email') || q.includes('mail') || q.includes('contact')) return `You can reach Pranav at ${knowledgeBase.email} or connect on LinkedIn at ${knowledgeBase.linkedin}.`;
      if (q.includes('phone') || q.includes('call') || q.includes('number')) return `Pranav's number is ${knowledgeBase.phone}.`;
      if (q.includes('education') || q.includes('study') || q.includes('school') || q.includes('university') || q.includes('laurier') || q.includes('bba')) return knowledgeBase.education;
      if (q.includes('skill') || q.includes('good at') || q.includes('know how to') || q.includes('technical')) return `Pranav's skillset: ${knowledgeBase.skills}`;
      if (q.includes('experience') || q.includes('work') || q.includes('job') || q.includes('career') || q.includes('role')) return `Here is Pranav's track record: ${knowledgeBase.experience}`;
      if (q.includes('project') || q.includes('build') || q.includes('made') || q.includes('app')) return `Pranav has built: \n${knowledgeBase.projects}`;
      if (q.includes('blockchain') || q.includes('waterloo blockchain')) return knowledgeBase.blockchain;
      if (q.includes('casehacks') || q.includes('sponsor')) return knowledgeBase.casehacks;
      
      // Fallback
      const fallbacks = [
        "Not in data, sorry buddy! Try asking about my skills, experience, or where I study.",
        "Hmm, that's not in my database, sorry buddy! Ask me about my BBA at Laurier, my projects, or how to contact me.",
        "Sorry buddy, my index doesn't contain that. Ask about CaseHacks, Waterloo Blockchain, or my automation projects!"
      ];
      return fallbacks[Math.floor(Math.random() * fallbacks.length)];
    }

    function addChatMessage(content, isUser) {
      const msgDiv = document.createElement('div');
      msgDiv.className = isUser ? 'chat-msg user' : 'chat-msg bot';
      // support newlines
      msgDiv.innerHTML = content.replace(/\n/g, '<br>');
      qaHistory.appendChild(msgDiv);
      qaHistory.scrollTop = qaHistory.scrollHeight;
    }

    function handleChatSubmit() {
      const question = qaInput.value.trim();
      if (!question) return;
      addChatMessage(question, true);
      
      // Typing indicator feel
      setTimeout(() => {
        const answer = answerQuestion(question);
        addChatMessage(answer, false);
      }, 350);
      
      qaInput.value = '';
    }

    qaSendBtn.addEventListener('click', handleChatSubmit);
    
    qaInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        handleChatSubmit();
      }
    });

});
