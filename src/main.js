import './style.css';
import { getData } from './getData.js';

const URL = 'https://raw.githubusercontent.com/mkatay/json_bells/refs/heads/main/rules';

let bellsData = {};
let selectedKey = 'h45';

const toMinutes = (timeStr) => {
  const [h, m] = timeStr.split(':').map(Number);
  return h * 60 + m;
};

const formatCurrentTime = (date) => {
  const h = String(date.getHours()).padStart(2, '0');
  const m = String(date.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
};

const getStatusText = (rules, now) => {
  if (!rules || rules.length === 0) return 'Nincs elérhető adat.';

  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const firstLesson = rules[0];
  const lastLesson = rules[rules.length - 1];

  if (currentMinutes < toMinutes(firstLesson.from)) {
    return `Szünet van. A(z) <span>${firstLesson.id}. óra</span> következik: <span>${firstLesson.from}</span>-tól.`;
  }

  if (currentMinutes >= toMinutes(lastLesson.to)) {
    return 'Véget ért a tanítás mára.';
  }

  for (let i = 0; i < rules.length; i++) {
    const start = toMinutes(rules[i].from);
    const end = toMinutes(rules[i].to);

    if (currentMinutes >= start && currentMinutes < end) {
      return `Jelenleg a(z) <span>${rules[i].id}. óra</span> tart (<span>${rules[i].from} - ${rules[i].to}</span>).`;
    }

    if (i < rules.length - 1) {
      const nextLesson = rules[i + 1];
      const nextStart = toMinutes(nextLesson.from);
      if (currentMinutes >= end && currentMinutes < nextStart) {
        return `Szünet van. A(z) <span>${nextLesson.id}. óra</span> következik: <span>${nextLesson.from}</span>-tól.`;
      }
    }
  }

  return '';
};

const updateDisplay = () => {
  const clockEl = document.getElementById('clock');
  const statusEl = document.getElementById('status');
  if (!clockEl || !statusEl || !bellsData[selectedKey]) return;

  const now = new Date();
  clockEl.textContent = formatCurrentTime(now);
  statusEl.innerHTML = getStatusText(bellsData[selectedKey].rules, now);
};

const renderApp = (data) => {
  bellsData = data;
  const keys = Object.keys(bellsData);
  if (!keys.includes(selectedKey)) {
    selectedKey = keys[0];
  }

  const app = document.getElementById('app');

  const radiosHtml = keys
    .map((key) => {
      const label = bellsData[key].title.replace(' (', '(').replace(' min)', "')");
      return `
        <label class="radio-option">
          <input type="radio" name="bellType" value="${key}" ${
        key === selectedKey ? 'checked' : ''
      } />
          <span>${label}</span>
        </label>
      `;
    })
    .join('');

  app.innerHTML = `
    <div class="card">
      <div class="radio-group">
        ${radiosHtml}
      </div>
      <div id="clock" class="clock">00:00</div>
      <div id="status" class="status">Betöltés...</div>
      <div class="actions">
        <button id="refreshBtn" class="btn">Frissítés</button>
      </div>
    </div>
  `;

  document.querySelectorAll('input[name="bellType"]').forEach((radio) => {
    radio.addEventListener('change', (e) => {
      selectedKey = e.target.value;
      updateDisplay();
    });
  });

  document.getElementById('refreshBtn').addEventListener('click', () => {
    getData(URL, renderApp);
  });

  updateDisplay();
};

getData(URL, renderApp);