// Shri Krishna Air Products (SKAP) - Interactive Logic

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initMobileMenu();
  initCatalogFilter();
  initEstimator();
  initRFQForm();
  initScrollReveal();
});

// Sticky header behavior
function initNavbar() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;

  const onScroll = () => {
    if (window.scrollY > 40) {
      navbar.classList.add('nav-scrolled');
    } else {
      navbar.classList.remove('nav-scrolled');
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

// Mobile Menu Toggle
function initMobileMenu() {
  const btn = document.getElementById('mobile-menu-btn');
  const menu = document.getElementById('mobile-menu');
  if (!btn || !menu) return;

  btn.addEventListener('click', () => {
    menu.classList.toggle('hidden');
  });

  menu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      menu.classList.add('hidden');
    });
  });
}

// Product & Service Catalog Filter
function initCatalogFilter() {
  const buttons = document.querySelectorAll('.catalog-filter-btn');
  const cards = document.querySelectorAll('.catalog-card');
  if (!buttons.length || !cards.length) return;

  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-filter');

      buttons.forEach(b => {
        b.classList.remove('bg-sky-600', 'text-white', 'border-sky-600', 'shadow-sm');
        b.classList.add('bg-white', 'text-slate-600', 'border-slate-200', 'hover:bg-slate-50');
      });

      btn.classList.remove('bg-white', 'text-slate-600', 'border-slate-200', 'hover:bg-slate-50');
      btn.classList.add('bg-sky-600', 'text-white', 'border-sky-600', 'shadow-sm');

      cards.forEach(card => {
        const category = card.getAttribute('data-category');
        if (target === 'all' || category === target) {
          card.classList.remove('hidden');
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });
}

// Live Industrial Pipeline Estimator
function initEstimator() {
  const gasSelect = document.getElementById('est-gas');
  const matSelect = document.getElementById('est-material');
  const sizeSelect = document.getElementById('est-size');
  const lengthInput = document.getElementById('est-length');
  const dropsInput = document.getElementById('est-drops');
  const prvToggle = document.getElementById('est-prv');
  const heaterToggle = document.getElementById('est-heater');

  const lengthDisplay = document.getElementById('est-length-val');
  const dropsDisplay = document.getElementById('est-drops-val');
  const totalDisplay = document.getElementById('est-total');
  const breakdownDisplay = document.getElementById('est-breakdown');
  const applyBtn = document.getElementById('est-apply-rfq');

  if (!gasSelect || !lengthInput) return;

  // Indicative rates derived from SKAP industrial BOM standards (INR)
  const pipeRates = {
    ss304: { '15NB': 170, '25NB': 250, '32NB': 340 },
    gi: { '15NB': 110, '25NB': 160, '32NB': 200 }
  };
  const fittingRatePerFt = 95;
  const dropRate = { ss304: 1900, gi: 1500 }; // Drop + valve + fittings avg

  function calculate() {
    const material = matSelect.value;
    const size = sizeSelect.value;
    const length = parseInt(lengthInput.value, 10) || 100;
    const drops = parseInt(dropsInput.value, 10) || 4;
    const includePRV = prvToggle.checked;
    const includeHeater = heaterToggle.checked;

    lengthDisplay.textContent = `${length.toLocaleString('en-IN')} FT`;
    dropsDisplay.textContent = `${drops} Points`;

    const pipeUnitRate = (pipeRates[material] && pipeRates[material][size]) || 250;
    const pipeCost = length * pipeUnitRate;
    const labourCost = length * fittingRatePerFt;
    const dropsCost = drops * (dropRate[material] + 625); // drop + ball valve
    const fittingsAllowance = Math.round((pipeCost + dropsCost) * 0.12); // Tees, elbows, nipples, gauges
    const prvCost = includePRV ? 85000 : 0;
    const heaterCost = includeHeater ? 46000 : 0;

    const totalBeforeGST = pipeCost + labourCost + dropsCost + fittingsAllowance + prvCost + heaterCost;

    totalDisplay.textContent = `₹${totalBeforeGST.toLocaleString('en-IN')}`;
    breakdownDisplay.innerHTML = `
      <div class="flex justify-between"><span>Pipe Supply (${size} ${material === 'ss304' ? 'SS 304 #40' : 'Jindal GI'}):</span><span class="font-mono-tech text-white">₹${pipeCost.toLocaleString('en-IN')}</span></div>
      <div class="flex justify-between"><span>Pipeline Fitting & Testing Labour:</span><span class="font-mono-tech text-white">₹${labourCost.toLocaleString('en-IN')}</span></div>
      <div class="flex justify-between"><span>${drops} Workstation Drops & Ball Valves:</span><span class="font-mono-tech text-white">₹${dropsCost.toLocaleString('en-IN')}</span></div>
      <div class="flex justify-between"><span>Tees, Elbows, Nipples & Gauges (Est.):</span><span class="font-mono-tech text-white">₹${fittingsAllowance.toLocaleString('en-IN')}</span></div>
      ${includePRV ? `<div class="flex justify-between text-cyan-300"><span>PRV Double Regulator Station:</span><span class="font-mono-tech">₹85,000</span></div>` : ''}
      ${includeHeater ? `<div class="flex justify-between text-cyan-300"><span>CO2 Gas Vaporizer Heater (SS Coil):</span><span class="font-mono-tech">₹46,000</span></div>` : ''}
    `;

    return { gas: gasSelect.value, material, size, length, drops, includePRV, includeHeater, totalBeforeGST };
  }

  [gasSelect, matSelect, sizeSelect, lengthInput, dropsInput, prvToggle, heaterToggle].forEach(el => {
    el.addEventListener('input', calculate);
    el.addEventListener('change', calculate);
  });

  let lastEstimatorSpec = null;

  if (applyBtn) {
    applyBtn.addEventListener('click', () => {
      const state = calculate();
      lastEstimatorSpec = state;
      const scopeBox = document.getElementById('rfq-details');
      const serviceSelect = document.getElementById('rfq-service');
      if (serviceSelect) serviceSelect.value = `${state.gas} Pipeline Turnkey`;
      if (scopeBox) {
        scopeBox.value = `Estimated Scope: ${state.gas} pipeline (${state.material === 'ss304' ? 'SS 304 #40' : 'Jindal GI'}, ${state.size}), approx ${state.length} FT run with ${state.drops} drop points${state.includePRV ? ', PRV Double Regulator Station' : ''}${state.includeHeater ? ', CO2 Gas Heater' : ''}. Indicative estimate: ₹${state.totalBeforeGST.toLocaleString('en-IN')} + GST. Please arrange a site survey & formal quotation.`;
      }
      document.getElementById('contact').scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => document.getElementById('rfq-name')?.focus(), 450);
    });
  }

  window.__skapGetEstimatorSpec = () => lastEstimatorSpec;
  calculate();
}

// RFQ Form Handler (generates direct WhatsApp / Email dispatch + syncs to SKAP Operations App)
function initRFQForm() {
  const form = document.getElementById('rfq-form');
  const statusBox = document.getElementById('rfq-status');
  const waBtn = document.getElementById('rfq-whatsapp-direct');
  if (!form) return;

  function buildMessage() {
    const name = document.getElementById('rfq-name')?.value.trim() || 'Client';
    const company = document.getElementById('rfq-company')?.value.trim() || 'Industrial Plant';
    const phone = document.getElementById('rfq-phone')?.value.trim() || '';
    const service = document.getElementById('rfq-service')?.value || 'Industrial Gas Pipeline';
    const details = document.getElementById('rfq-details')?.value.trim() || 'Requesting quotation & site survey.';
    return { name, company, phone, service, details };
  }

  function pushToSkapApp(data) {
    const now = new Date();
    const rfqObj = {
      id: 'rfq_' + Date.now().toString(36),
      createdAt: now.toISOString().slice(0, 10),
      name: data.name,
      company: data.company,
      phone: data.phone,
      service: data.service,
      details: data.details,
      estimatorSpec: typeof window.__skapGetEstimatorSpec === 'function' ? window.__skapGetEstimatorSpec() : null,
      status: 'New'
    };

    try {
      const key = 'skap_website_rfqs_v1';
      const existing = JSON.parse(localStorage.getItem(key) || '[]');
      existing.unshift(rfqObj);
      localStorage.setItem(key, JSON.stringify(existing));
    } catch (e) {}

    if (location.protocol !== 'file:') {
      fetch('/api/rfqs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(rfqObj)
      }).catch(() => {});
    }
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = buildMessage();
    pushToSkapApp(data);

    const mailSubject = encodeURIComponent(`RFQ: ${data.service} - ${data.company}`);
    const mailBody = encodeURIComponent(
      `Dear Shri Krishna Air Products Team,\n\n` +
      `Name: ${data.name}\n` +
      `Company: ${data.company}\n` +
      `Phone: ${data.phone}\n` +
      `Requirement: ${data.service}\n\n` +
      `Project Details:\n${data.details}\n\n` +
      `Please share your formal quotation / schedule a site visit.`
    );

    const waText = encodeURIComponent(
      `*New Inquiry for SKAP*\n*Name:* ${data.name}\n*Company:* ${data.company}\n*Phone:* ${data.phone}\n*Service:* ${data.service}\n*Details:* ${data.details}`
    );

    statusBox.innerHTML = `
      <div class="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 space-y-3">
        <div class="flex items-center gap-2 font-bold text-sm">
          <svg class="w-5 h-5 text-emerald-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
          Inquiry Ready! Choose how you'd like to dispatch it instantly:
        </div>
        <div class="flex flex-wrap gap-2">
          <a href="https://wa.me/918708213298?text=${waText}" target="_blank" rel="noopener" class="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition">
            Send via WhatsApp (+91 87082 13298)
          </a>
          <a href="mailto:shrikrishnaair@gmail.com?subject=${mailSubject}&body=${mailBody}" class="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition">
            Open in Email App
          </a>
        </div>
      </div>
    `;
    statusBox.classList.remove('hidden');
  });

  if (waBtn) {
    waBtn.addEventListener('click', () => {
      const data = buildMessage();
      const waText = encodeURIComponent(
        `Hello Shri Krishna Air Products, I would like a quotation for *${data.service}* (${data.company}). Details: ${data.details}`
      );
      window.open(`https://wa.me/918708213298?text=${waText}`, '_blank', 'noopener');
    });
  }
}

// Intersection Observer for subtle reveal animations
function initScrollReveal() {
  const els = document.querySelectorAll('.fade-up');
  if (!('IntersectionObserver' in window)) {
    els.forEach(el => el.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  els.forEach(el => observer.observe(el));
}

// Hero Plant Photo / CAD Schematic Toggle
function switchHeroVisual(mode) {
  const photoPanel = document.getElementById('hero-panel-photo');
  const schematicPanel = document.getElementById('hero-panel-schematic');
  const tabPhoto = document.getElementById('hero-tab-photo');
  const tabSchematic = document.getElementById('hero-tab-schematic');
  const title = document.getElementById('hero-visual-title');

  if (!photoPanel || !schematicPanel) return;

  const activeCls = 'px-2.5 py-1 rounded-md bg-sky-600 text-white font-semibold transition';
  const inactiveCls = 'px-2.5 py-1 rounded-md text-slate-400 hover:text-white font-medium transition';

  if (mode === 'photo') {
    photoPanel.classList.remove('hidden');
    schematicPanel.classList.add('hidden');
    tabPhoto.className = activeCls;
    tabSchematic.className = inactiveCls;
    if (title) title.textContent = 'SITE VIEW // SS-304 OVERHEAD NETWORK';
  } else {
    photoPanel.classList.add('hidden');
    schematicPanel.classList.remove('hidden');
    tabPhoto.className = inactiveCls;
    tabSchematic.className = activeCls;
    if (title) title.textContent = 'SCHEMATIC // CO2 & O2 SS-304 TURNKEY LINE';
  }
}

// Gallery Lightbox Controls
function openLightbox(src, title, caption) {
  const modal = document.getElementById('lightbox-modal');
  const img = document.getElementById('lightbox-img');
  const titleEl = document.getElementById('lightbox-title');
  const captionEl = document.getElementById('lightbox-caption');
  if (!modal || !img) return;

  img.src = src;
  img.alt = title || '';
  if (titleEl) titleEl.textContent = title || '';
  if (captionEl) captionEl.textContent = caption || '';
  modal.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  const modal = document.getElementById('lightbox-modal');
  if (!modal) return;
  modal.classList.add('hidden');
  document.body.style.overflow = '';
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeLightbox();
});

