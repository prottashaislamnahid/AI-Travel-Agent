/* ═══════════════════════════════════════════════
   VOYARA — AI TRAVEL AGENT
   script.js — Full SPA logic
   Covers: Routing, Planner, Stepper, Weather,
           Currency, Destinations, Contact, Nav
═══════════════════════════════════════════════ */

'use strict';

/* ─────────────────────────────────────────────
   1. SPA ROUTER
───────────────────────────────────────────── */
const PAGES = ['home', 'plan', 'destinations', 'tools', 'pricing', 'about', 'contact'];

function showPage(pageId) {
  if (!PAGES.includes(pageId)) pageId = 'home';

  // Hide all pages
  PAGES.forEach(id => {
    const el = document.getElementById(`page-${id}`);
    if (el) el.classList.remove('active');
  });

  // Show target page
  const target = document.getElementById(`page-${pageId}`);
  if (target) {
    target.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  // Update active nav link
  document.querySelectorAll('[data-page]').forEach(link => {
    link.classList.toggle('active', link.dataset.page === pageId);
  });

  // Close mobile menu
  closeMobileMenu();

  // Lazy-init page features
  if (pageId === 'destinations') initDestinationsPage();
  if (pageId === 'tools')        initCurrencySelects();
}

function getPageFromHash() {
  const hash = window.location.hash.replace('#', '').trim();
  return PAGES.includes(hash) ? hash : 'home';
}

window.addEventListener('hashchange', () => showPage(getPageFromHash()));
window.addEventListener('DOMContentLoaded', () => {
  showPage(getPageFromHash());
  initAll();
});

// Intercept all data-page links
document.addEventListener('click', e => {
  const link = e.target.closest('[data-page]');
  if (!link) return;
  e.preventDefault();
  const page = link.dataset.page;
  window.location.hash = page;
  showPage(page);
});


/* ─────────────────────────────────────────────
   2. NAVBAR — Mobile burger & scroll effect
───────────────────────────────────────────── */
const navbar     = document.getElementById('navbar');
const burger     = document.getElementById('nav-burger');
const mobileMenu = document.getElementById('mobile-menu');
let menuOpen     = false;

function closeMobileMenu() {
  menuOpen = false;
  mobileMenu.classList.remove('open');
  burger.setAttribute('aria-expanded', 'false');
}

burger.addEventListener('click', () => {
  menuOpen = !menuOpen;
  mobileMenu.classList.toggle('open', menuOpen);
  burger.setAttribute('aria-expanded', String(menuOpen));
});

// Scroll shadow on navbar
window.addEventListener('scroll', () => {
  navbar.style.boxShadow = window.scrollY > 10
    ? '0 4px 30px rgba(0,0,0,0.4)'
    : 'none';
}, { passive: true });


/* ─────────────────────────────────────────────
   3. PLAN PAGE — State
───────────────────────────────────────────── */
const planState = {
  loading:      false,
  steps:        [],   // { step_number, step_name, reasoning }[]
  currentStep:  0,    // 0-indexed
  itinerary:    '',
  tripType:     'leisure',
};

/* ─────────────────────────────────────────────
   3a. TRIP TYPE PILLS
───────────────────────────────────────────── */
document.querySelectorAll('#trip-type-pills .pill').forEach(pill => {
  pill.addEventListener('click', () => {
    document.querySelectorAll('#trip-type-pills .pill').forEach(p => p.classList.remove('active'));
    pill.classList.add('active');
    planState.tripType = pill.dataset.type;
  });
});


/* ─────────────────────────────────────────────
   3b. MULTI-CITY TOGGLE
───────────────────────────────────────────── */
const multiCityToggle = document.getElementById('multi-city-toggle');
const singleDest      = document.getElementById('single-dest');
const multiDest       = document.getElementById('multi-dest');
const addCityBtn      = document.getElementById('add-city-btn');
const cityInputs      = document.getElementById('city-inputs');

multiCityToggle.addEventListener('change', () => {
  const multi = multiCityToggle.checked;
  singleDest.style.display = multi ? 'none' : 'block';
  multiDest.style.display  = multi ? 'block' : 'none';
});

addCityBtn.addEventListener('click', () => {
  const rows = cityInputs.querySelectorAll('.city-input-row');
  if (rows.length >= 5) {
    addCityBtn.textContent = 'Max 5 cities reached';
    addCityBtn.disabled = true;
    return;
  }
  const idx = rows.length + 1;
  const row = document.createElement('div');
  row.className = 'city-input-row';
  row.innerHTML = `<input type="text" class="city-input" placeholder="City ${idx} — e.g. Rome" />`;
  cityInputs.appendChild(row);

  if (cityInputs.querySelectorAll('.city-input-row').length >= 5) {
    addCityBtn.textContent = 'Max 5 cities reached';
    addCityBtn.disabled = true;
  }
});


/* ─────────────────────────────────────────────
   3c. BUILD QUERY STRING
───────────────────────────────────────────── */
function buildQuery() {
  const isMulti = multiCityToggle.checked;

  if (isMulti) {
    const cities = [...cityInputs.querySelectorAll('.city-input')]
      .map(i => i.value.trim())
      .filter(Boolean);

    if (cities.length < 2) {
      alert('Please enter at least 2 cities for a multi-city trip.');
      return null;
    }

    const desc  = document.getElementById('multi-query').value.trim();
    const route = cities.join(' → ');
    return `Multi-city trip: ${route}. ${desc || ''}`.trim();
  }

  const q = document.getElementById('query').value.trim();
  if (!q) {
    alert('Please describe your trip first.');
    return null;
  }
  return q;
}


/* ─────────────────────────────────────────────
   3d. PLAN BUTTON — API call & stepper init
───────────────────────────────────────────── */
const planBtn      = document.getElementById('plan-btn');
const planBtnText  = document.getElementById('plan-btn-text');
const planSpinner  = document.getElementById('plan-spinner');
const planIdle     = document.getElementById('plan-idle');
const planStepper  = document.getElementById('plan-stepper');
const planError    = document.getElementById('plan-error');
const planErrorMsg = document.getElementById('plan-error-msg');

planBtn.addEventListener('click', async () => {
  if (planState.loading) return;

  const query = buildQuery();
  if (!query) return;

  const budget    = document.getElementById('budget').value;
  const travelers = document.getElementById('travelers').value;

  // Build payload
  const payload = { query };
  if (planState.tripType) payload.query += ` (Trip type: ${planState.tripType})`;
  if (budget)    payload.budget_preference = budget;
  if (travelers) payload.num_travelers     = parseInt(travelers);

  // UI: loading state
  planState.loading = true;
  setPlanLoading(true);
  planIdle.style.display             = 'none';
  planError.style.display            = 'none';
  planStepper.style.display          = 'block';
  document.getElementById('final-itinerary-box').style.display = 'none';

  // Show stepper in "loading" skeleton
  renderStepperLoading();

  try {
    const res = await fetch('/api/plan', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(payload),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Unknown error' }));
      throw new Error(err.detail || `HTTP ${res.status}`);
    }

    const data = await res.json();

    planState.steps       = data.reasoning_steps || [];
    planState.itinerary   = data.final_itinerary  || '';
    planState.currentStep = 0;

    renderStepper();
    renderFinalItinerary();

  } catch (err) {
    console.error('Plan error:', err);
    planStepper.style.display  = 'none';
    planIdle.style.display     = 'none';
    planError.style.display    = 'block';
    planErrorMsg.textContent   = err.message || 'Failed to generate plan. Please try again.';
  } finally {
    planState.loading = false;
    setPlanLoading(false);
  }
});

function setPlanLoading(on) {
  planBtn.disabled            = on;
  planBtnText.textContent     = on ? 'Planning...' : 'Generate Itinerary';
  planSpinner.style.display   = on ? 'block' : 'none';
}


/* ─────────────────────────────────────────────
   3e. STEPPER RENDER
───────────────────────────────────────────── */
const stepCounter      = document.getElementById('step-counter');
const stepProgressFill = document.getElementById('step-progress-fill');
const stepDots         = document.getElementById('step-dots');
const stepContentArea  = document.getElementById('step-content-area');
const stepPrev         = document.getElementById('step-prev');
const stepNext         = document.getElementById('step-next');

function renderStepperLoading() {
  stepCounter.textContent      = 'Generating...';
  stepProgressFill.style.width = '0%';
  stepDots.innerHTML           = '';
  stepContentArea.innerHTML    = `
    <div class="step-loading">
      <div class="step-loading-ring"></div>
      <span>AI is reasoning through your trip...</span>
    </div>`;
  stepPrev.disabled = true;
  stepNext.disabled = true;
}

function renderStepper() {
  const total   = planState.steps.length;
  const current = planState.currentStep;

  // Counter
  stepCounter.textContent = `Step ${current + 1} / ${total}`;

  // Progress bar
  stepProgressFill.style.width = `${((current + 1) / total) * 100}%`;

  // Dots
  stepDots.innerHTML = planState.steps.map((s, i) => `
    <div class="step-dot ${i === current ? 'active' : i < current ? 'done' : ''}"
         data-idx="${i}" title="${s.step_name}">
      ${i + 1}
    </div>`).join('');

  // Dot click
  stepDots.querySelectorAll('.step-dot').forEach(dot => {
    dot.addEventListener('click', () => {
      planState.currentStep = parseInt(dot.dataset.idx);
      renderStepper();
    });
  });

  // Step content
  const step = planState.steps[current];
  stepContentArea.innerHTML = `
    <div class="step-name-tag">${step.step_name}</div>
    <div class="markdown-body">${marked.parse(step.reasoning)}</div>`;

  // Nav buttons
  stepPrev.disabled = current === 0;
  stepNext.disabled = current === total - 1;

  // Update next button label at last step
  stepNext.textContent = current === total - 1 ? 'View Itinerary ↓' : 'Next →';
}

function renderFinalItinerary() {
  const box     = document.getElementById('final-itinerary-box');
  const content = document.getElementById('itinerary-content');
  content.innerHTML = marked.parse(planState.itinerary);
  box.style.display = 'block';
  // Scroll to itinerary smoothly after a beat
  setTimeout(() => box.scrollIntoView({ behavior: 'smooth', block: 'start' }), 300);
}

// Prev / Next navigation
stepPrev.addEventListener('click', () => {
  if (planState.currentStep > 0) {
    planState.currentStep--;
    renderStepper();
  }
});

stepNext.addEventListener('click', () => {
  const total = planState.steps.length;
  if (planState.currentStep < total - 1) {
    planState.currentStep++;
    renderStepper();
  } else {
    // Already at last step — scroll to itinerary
    document.getElementById('final-itinerary-box')
      .scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
});

// Reset plan
document.getElementById('plan-reset-btn').addEventListener('click', () => {
  planState.steps       = [];
  planState.currentStep = 0;
  planState.itinerary   = '';

  planStepper.style.display = 'none';
  planIdle.style.display    = 'flex';
  document.getElementById('final-itinerary-box').style.display = 'none';

  document.getElementById('query').value      = '';
  document.getElementById('budget').value     = '';
  document.getElementById('travelers').value  = '';
  document.getElementById('multi-query').value = '';
  multiCityToggle.checked       = false;
  singleDest.style.display      = 'block';
  multiDest.style.display       = 'none';

  window.scrollTo({ top: 0, behavior: 'smooth' });
});


/* ─────────────────────────────────────────────
   4. DESTINATIONS PAGE
───────────────────────────────────────────── */
const ALL_DESTINATIONS = [
  { name: 'Tokyo',      country: 'Japan',       region: 'Asia',          cssClass: 'dest-tokyo',    query: '3-day trip to Tokyo, Japan' },
  { name: 'Kyoto',      country: 'Japan',       region: 'Asia',          cssClass: 'dest-tokyo',    query: '4-day cultural trip to Kyoto, Japan' },
  { name: 'Paris',      country: 'France',      region: 'Europe',        cssClass: 'dest-paris',    query: '5-day romantic trip to Paris, France' },
  { name: 'Rome',       country: 'Italy',       region: 'Europe',        cssClass: 'dest-istanbul', query: '4-day historical trip to Rome, Italy' },
  { name: 'Barcelona',  country: 'Spain',       region: 'Europe',        cssClass: 'dest-paris',    query: '5-day trip to Barcelona, Spain' },
  { name: 'Bali',       country: 'Indonesia',   region: 'Southeast Asia', cssClass: 'dest-bali',   query: '7-day adventure trip to Bali, Indonesia' },
  { name: 'Bangkok',    country: 'Thailand',    region: 'Southeast Asia', cssClass: 'dest-bali',   query: '5-day trip to Bangkok, Thailand' },
  { name: 'New York',   country: 'USA',         region: 'Americas',      cssClass: 'dest-ny',       query: '4-day city break in New York, USA' },
  { name: 'Cancun',     country: 'Mexico',      region: 'Americas',      cssClass: 'dest-bali',     query: '6-day beach trip to Cancun, Mexico' },
  { name: 'Nairobi',    country: 'Kenya',       region: 'Africa',        cssClass: 'dest-nairobi',  query: '6-day safari trip to Nairobi, Kenya' },
  { name: 'Cape Town',  country: 'South Africa',region: 'Africa',        cssClass: 'dest-nairobi',  query: '5-day trip to Cape Town, South Africa' },
  { name: 'Istanbul',   country: 'Turkey',      region: 'Middle East',   cssClass: 'dest-istanbul', query: '5-day historical trip to Istanbul, Turkey' },
  { name: 'Dubai',      country: 'UAE',         region: 'Middle East',   cssClass: 'dest-istanbul', query: '4-day luxury trip to Dubai, UAE' },
  { name: 'Singapore',  country: 'Singapore',   region: 'Southeast Asia', cssClass: 'dest-ny',     query: '4-day trip to Singapore' },
  { name: 'London',     country: 'UK',          region: 'Europe',        cssClass: 'dest-paris',    query: '5-day trip to London, UK' },
  { name: 'Santorini',  country: 'Greece',      region: 'Europe',        cssClass: 'dest-bali',     query: '4-day romantic trip to Santorini, Greece' },
];

let destFilter = 'all';

function initDestinationsPage() {
  renderDestGrid();
  initDestFilters();
}

function renderDestGrid() {
  const grid = document.getElementById('destinations-grid');
  const list = destFilter === 'all'
    ? ALL_DESTINATIONS
    : ALL_DESTINATIONS.filter(d => d.region === destFilter);

  grid.innerHTML = list.map(d => `
    <div class="dest-card" data-query="${d.query}" data-dest="plan">
      <div class="dest-img ${d.cssClass}"></div>
      <div class="dest-info">
        <span class="dest-tag">${d.region}</span>
        <h3>${d.name}</h3>
        <p>${d.country}</p>
      </div>
    </div>`).join('');

  // Attach click handlers
  grid.querySelectorAll('.dest-card').forEach(card => {
    card.addEventListener('click', () => {
      prefillPlan(card.dataset.query);
    });
  });
}

function initDestFilters() {
  document.querySelectorAll('.filter-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      document.querySelectorAll('.filter-pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      destFilter = pill.dataset.filter;
      renderDestGrid();
    });
  });
}

// Home page destination cards
document.querySelectorAll('.dest-grid .dest-card').forEach(card => {
  card.addEventListener('click', () => {
    prefillPlan(card.dataset.query);
  });
});

function prefillPlan(query) {
  // Switch to plan page
  window.location.hash = 'plan';
  showPage('plan');

  // Fill the query textarea
  multiCityToggle.checked  = false;
  singleDest.style.display = 'block';
  multiDest.style.display  = 'none';

  const textarea = document.getElementById('query');
  textarea.value = query;
  textarea.focus();
}


/* ─────────────────────────────────────────────
   5. WEATHER TOOL — Open-Meteo (no API key)
───────────────────────────────────────────── */
const WMO_CODES = {
  0: 'Clear sky', 1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast',
  45: 'Fog', 48: 'Icy fog',
  51: 'Light drizzle', 53: 'Moderate drizzle', 55: 'Heavy drizzle',
  61: 'Slight rain', 63: 'Moderate rain', 65: 'Heavy rain',
  71: 'Slight snow', 73: 'Moderate snow', 75: 'Heavy snow',
  80: 'Rain showers', 81: 'Moderate showers', 82: 'Violent showers',
  95: 'Thunderstorm', 96: 'Thunderstorm w/ hail', 99: 'Thunderstorm w/ heavy hail',
};

const DAYS_SHORT = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

document.getElementById('weather-btn').addEventListener('click', fetchWeather);
document.getElementById('weather-city').addEventListener('keydown', e => {
  if (e.key === 'Enter') fetchWeather();
});

async function fetchWeather() {
  const city = document.getElementById('weather-city').value.trim();
  if (!city) return;

  const resultEl  = document.getElementById('weather-result');
  const currentEl = document.getElementById('weather-current');
  const forecastEl= document.getElementById('weather-forecast');
  const errEl     = document.getElementById('weather-error');
  const loadEl    = document.getElementById('weather-loading');

  resultEl.style.display  = 'none';
  errEl.style.display     = 'none';
  loadEl.style.display    = 'flex';

  try {
    // Step 1: geocode city via Open-Meteo geocoding API
    const geoRes = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
    );
    const geoData = await geoRes.json();

    if (!geoData.results || geoData.results.length === 0) {
      throw new Error(`City "${city}" not found. Try a different spelling.`);
    }

    const { latitude, longitude, name, country } = geoData.results[0];

    // Step 2: get weather from Open-Meteo
    const wxRes = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}` +
      `&current=temperature_2m,weathercode,windspeed_10m,relative_humidity_2m` +
      `&daily=temperature_2m_max,temperature_2m_min,weathercode` +
      `&timezone=auto&forecast_days=5`
    );
    const wxData = await wxRes.json();

    const cur  = wxData.current;
    const daily= wxData.daily;

    // Render current
    const temp    = Math.round(cur.temperature_2m);
    const desc    = WMO_CODES[cur.weathercode] || 'Unknown';
    const wind    = Math.round(cur.windspeed_10m);
    const humidity= cur.relative_humidity_2m;

    currentEl.innerHTML = `
      <div class="weather-temp">${temp}°C</div>
      <div class="weather-meta">
        <span class="weather-city-name">${name}, ${country}</span>
        <span class="weather-desc">${desc}</span>
        <span class="weather-wind">💨 ${wind} km/h · 💧 ${humidity}%</span>
      </div>`;

    // Render 5-day forecast
    forecastEl.innerHTML = daily.time.slice(0,5).map((dateStr, i) => {
      const date   = new Date(dateStr + 'T00:00:00');
      const dayLabel = i === 0 ? 'Today' : DAYS_SHORT[date.getDay()];
      const hi     = Math.round(daily.temperature_2m_max[i]);
      const lo     = Math.round(daily.temperature_2m_min[i]);
      return `
        <div class="forecast-day">
          <div class="forecast-d">${dayLabel}</div>
          <div class="forecast-t">${hi}°</div>
          <div class="forecast-lo">${lo}°</div>
        </div>`;
    }).join('');

    resultEl.style.display = 'block';
  } catch (err) {
    errEl.textContent    = err.message || 'Failed to fetch weather.';
    errEl.style.display  = 'block';
  } finally {
    loadEl.style.display = 'none';
  }
}


/* ─────────────────────────────────────────────
   6. CURRENCY CONVERTER — ExchangeRate-API (free)
───────────────────────────────────────────── */
const CURRENCIES = [
  'USD','EUR','GBP','JPY','AUD','CAD','CHF','CNY','SEK','NZD',
  'MXN','SGD','HKD','NOK','KRW','TRY','RUB','INR','BRL','ZAR',
  'DKK','PLN','THB','IDR','HUF','CZK','ILS','CLP','PHP','AED',
  'COP','SAR','MYR','RON','NGN','BDT','PKR','VND','EGP','UAH',
  'ARS','PEN','TWD','KWD','QAR','OMR','BHD','JOD','MAD','TND',
];

let ratesCache     = {};
let ratesCacheBase = '';

function initCurrencySelects() {
  const fromSel = document.getElementById('currency-from');
  const toSel   = document.getElementById('currency-to');

  if (fromSel.options.length > 1) return; // already populated

  CURRENCIES.forEach(c => {
    fromSel.add(new Option(c, c));
    toSel.add(new Option(c, c));
  });

  // Defaults: USD → EUR
  fromSel.value = 'USD';
  toSel.value   = 'EUR';
}

document.getElementById('convert-btn').addEventListener('click', fetchConversion);

document.getElementById('currency-swap-btn').addEventListener('click', () => {
  const from = document.getElementById('currency-from');
  const to   = document.getElementById('currency-to');
  const tmp  = from.value;
  from.value = to.value;
  to.value   = tmp;
  // Clear result after swap
  document.getElementById('currency-result').style.display = 'none';
});

async function fetchConversion() {
  const amount  = parseFloat(document.getElementById('currency-amount').value);
  const fromCur = document.getElementById('currency-from').value;
  const toCur   = document.getElementById('currency-to').value;

  const resultEl  = document.getElementById('currency-result');
  const errEl     = document.getElementById('currency-error');
  const loadEl    = document.getElementById('currency-loading');

  resultEl.style.display = 'none';
  errEl.style.display    = 'none';

  if (!amount || amount <= 0) {
    errEl.textContent   = 'Please enter a valid amount.';
    errEl.style.display = 'block';
    return;
  }

  if (fromCur === toCur) {
    resultEl.innerHTML = `
      <div class="currency-amount-big">${amount.toFixed(2)} ${toCur}</div>
      <div class="currency-rate-info">1 ${fromCur} = 1 ${toCur}</div>`;
    resultEl.style.display = 'block';
    return;
  }

  loadEl.style.display = 'flex';

  try {
    // Use cached rates if base matches
    if (ratesCacheBase !== fromCur || Object.keys(ratesCache).length === 0) {
      const res  = await fetch(`https://open.er-api.com/v6/latest/${fromCur}`);
      const data = await res.json();

      if (data.result !== 'success') throw new Error('Exchange rate API error.');

      ratesCache     = data.rates;
      ratesCacheBase = fromCur;
    }

    const rate      = ratesCache[toCur];
    if (!rate)      throw new Error(`Rate for ${toCur} not available.`);

    const converted = (amount * rate).toFixed(2);
    const rateStr   = rate < 0.01 ? rate.toFixed(6) : rate.toFixed(4);

    resultEl.innerHTML = `
      <div class="currency-amount-big">${Number(converted).toLocaleString()} ${toCur}</div>
      <div class="currency-rate-info">1 ${fromCur} = ${rateStr} ${toCur} · Live rate</div>`;
    resultEl.style.display = 'block';

  } catch (err) {
    errEl.textContent   = err.message || 'Failed to fetch exchange rates.';
    errEl.style.display = 'block';
  } finally {
    loadEl.style.display = 'none';
  }
}


/* ─────────────────────────────────────────────
   7. CONTACT FORM
───────────────────────────────────────────── */
document.getElementById('contact-submit').addEventListener('click', () => {
  const name    = document.getElementById('contact-name').value.trim();
  const email   = document.getElementById('contact-email').value.trim();
  const message = document.getElementById('contact-message').value.trim();

  if (!name || !email || !message) {
    alert('Please fill in all fields.');
    return;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    alert('Please enter a valid email address.');
    return;
  }

  // Simulate send (no backend endpoint for contact)
  document.getElementById('contact-form').style.display    = 'none';
  document.getElementById('contact-success').style.display = 'block';
});


/* ─────────────────────────────────────────────
   8. GLOBAL INIT
───────────────────────────────────────────── */
function initAll() {
  // Pre-populate currency selects on load
  // (will also be called on tools page visit, idempotent)
  initCurrencySelects();

  // Keyboard navigation: Escape closes mobile menu
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeMobileMenu();
  });

  // Pre-fill plan page if a query is passed via hash param
  // e.g. #plan?q=Tokyo (future-proof hook)
  const hash = window.location.hash;
  if (hash.startsWith('#plan?q=')) {
    const q = decodeURIComponent(hash.replace('#plan?q=', ''));
    setTimeout(() => prefillPlan(q), 100);
  }
}
