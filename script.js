(() => {
    'use strict';

    const LANGS = {
        en: { label: 'English' },
        bg: { label: 'Български' },
    };

    const STRINGS = {
        en: {
            language: 'Language',
            currency: 'Currency',
            campaignStart: 'Campaign Start',
            campaignEnd: 'Campaign End',
            totalRevenue: 'Total Revenue',
            avgOrderValue: 'Avg. Order Value',
            prospects: 'Prospects',
            leads: 'Leads',
            customers: 'Customers',
            leadRate: 'Lead Response Rate',
            prospectRate: 'Prospect Response Rate',
            months: 'Months',
            month: 'Month',
            people: 'people',
        },
        bg: {
            language: 'Език',
            currency: 'Валута',
            campaignStart: 'Начало на кампанията',
            campaignEnd: 'Край на кампанията',
            totalRevenue: 'Общ оборот',
            avgOrderValue: 'Средна стойност на поръчката',
            prospects: 'Контакти',
            leads: 'Потенциални клиенти',
            customers: 'Клиенти',
            leadRate: 'Процент отговори от потенциални клиенти',
            prospectRate: 'Процент отговори от контакти',
            months: 'Месеци',
            month: 'Месец',
            people: 'души',
        },
    };

    const MONTH_NAMES = {
        en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
        bg: ['Яну', 'Фев', 'Мар', 'Апр', 'Май', 'Юни', 'Юли', 'Авг', 'Сеп', 'Окт', 'Ное', 'Дек'],
    };

    const NUMBER_LOCALE = { en: 'en-US', bg: 'bg-BG' };

    const CURRENCIES = [
        { code: 'USD', symbol: '$', name: { en: 'US Dollar', bg: 'Щатски долар' } },
        { code: 'EUR', symbol: '€', name: { en: 'Euro', bg: 'Евро' } },
        { code: 'GBP', symbol: '£', name: { en: 'British Pound', bg: 'Британска лира' } },
        { code: 'BGN', symbol: 'лв.', name: { en: 'Bulgarian Lev', bg: 'Български лев' } },
    ];

    const CHART = { margin: { top: 12, right: 16, bottom: 34, left: 48 }, pad: 0.1 };

    const $ = (id) => document.getElementById(id);
    const els = {
        language: $('language'),
        currency: $('currency'),
        flag: $('flag'),
        start: $('start'),
        end: $('end'),
        startText: $('startText'),
        endText: $('endText'),
        revenue: $('revenue'),
        aov: $('aov'),
        leadRate: $('leadRate'),
        prospectRate: $('prospectRate'),
        leadRateValue: $('leadRateValue'),
        prospectRateValue: $('prospectRateValue'),
        chart: $('chart'),
        tooltip: $('tooltip'),
    };

    const state = { lang: 'en', months: 6, customers: 0, leads: 0, prospects: 0 };
    let introPlayed = false;

    /* ---------- Flags ---------- */

    function flagSvg(lang) {
        if (lang === 'bg') {
            return '<svg viewBox="0 0 24 16"><rect width="24" height="16" fill="#fff"/>' +
                '<rect y="5.33" width="24" height="5.34" fill="#00966e"/>' +
                '<rect y="10.67" width="24" height="5.33" fill="#d62612"/></svg>';
        }
        const h = 16 / 13;
        let stripes = '';
        for (let i = 0; i < 7; i++) {
            stripes += `<rect y="${(i * 2 * h).toFixed(3)}" width="24" height="${h.toFixed(3)}" fill="#b22234"/>`;
        }
        let stars = '';
        for (let r = 0; r < 4; r++) {
            for (let c = 0; c < 5; c++) {
                stars += `<circle cx="${1.6 + c * 1.9}" cy="${1.3 + r * 1.9}" r=".45" fill="#fff"/>`;
            }
        }
        return '<svg viewBox="0 0 24 16"><rect width="24" height="16" fill="#fff"/>' + stripes +
            '<rect width="10.4" height="8.62" fill="#3c3b6e"/>' + stars + '</svg>';
    }

    /* ---------- Helpers ---------- */

    const t = (key) => STRINGS[state.lang][key];
    const num = (value) => {
        const n = parseFloat(value);
        return Number.isFinite(n) ? n : 0;
    };
    const ceil = (value) => Math.ceil(Math.round(value * 1e6) / 1e6);
    const fmtInt = (value) => new Intl.NumberFormat(NUMBER_LOCALE[state.lang]).format(value);
    const fmtPct = (value) => `${+value.toFixed(1)}%`;

    function parseIso(iso) {
        const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
        return m ? { y: +m[1], m: +m[2], d: +m[3] } : null;
    }

    function formatDate(iso) {
        const p = parseIso(iso);
        if (!p) return '';
        return `${String(p.d).padStart(2, '0')}-${MONTH_NAMES[state.lang][p.m - 1]}-${p.y}`;
    }

    function campaignMonths() {
        const a = parseIso(els.start.value);
        const b = parseIso(els.end.value);
        if (!a || !b) return 1;
        const days = (Date.UTC(b.y, b.m - 1, b.d) - Date.UTC(a.y, a.m - 1, a.d)) / 86400000;
        return Math.min(48, Math.max(1, Math.round(days / 30.4375)));
    }

    function niceTicks(max) {
        const raw = max / 6;
        const mag = Math.pow(10, Math.floor(Math.log10(raw)));
        const res = raw / mag;
        let step = res >= 5 ? 5 * mag : res >= 2 ? 2 * mag : mag;
        step = Math.max(1, step);
        const ticks = [];
        for (let v = 0; v <= max; v += step) ticks.push(v);
        return ticks;
    }

    /* ---------- Calculation ---------- */

    function calculate() {
        const revenue = Math.max(0, num(els.revenue.value));
        const aov = num(els.aov.value);
        const leadRate = num(els.leadRate.value) || 1;
        const prospectRate = num(els.prospectRate.value) || 1;

        // Formula 01: customers = revenue / average order value
        const customers = aov > 0 ? ceil(revenue / aov) : 0;
        // Formula 02: leads = customers * 100 / lead response rate
        const leads = ceil((customers * 100) / leadRate);
        // Formula 03: prospects = leads * 100 / prospect response rate
        const prospects = ceil((leads * 100) / prospectRate);

        state.customers = customers;
        state.leads = leads;
        state.prospects = prospects;
        state.months = campaignMonths();
    }

    /* ---------- Rendering: stats ---------- */

    function setSliderVisuals() {
        [els.leadRate, els.prospectRate].forEach((input) => {
            const min = +input.min;
            const max = +input.max;
            input.style.setProperty('--r', ((input.value - min) / (max - min)).toFixed(4));
        });
        els.leadRateValue.textContent = `${num(els.leadRate.value).toFixed(2)}%`;
        els.prospectRateValue.textContent = `${num(els.prospectRate.value).toFixed(2)}%`;
    }

    function renderStats() {
        const { customers, leads, prospects } = state;
        const leadsPct = prospects ? (leads / prospects) * 100 : 0;
        const customersPct = prospects ? (customers / prospects) * 100 : 0;
        const prospectsPct = prospects ? 100 : 0;

        $('prospectsValue').textContent = fmtInt(prospects);
        $('leadsValue').textContent = fmtInt(leads);
        $('customersValue').textContent = fmtInt(customers);

        $('prospectsPct').textContent = fmtPct(prospectsPct);
        $('leadsPct').textContent = fmtPct(leadsPct);
        $('customersPct').textContent = fmtPct(customersPct);

        $('prospectsBar').style.width = `${prospectsPct}%`;
        $('leadsBar').style.width = `${leadsPct}%`;
        $('customersBar').style.width = `${customersPct}%`;
    }

    /* ---------- Rendering: chart ---------- */

    function monthData() {
        const { months, customers, leads, prospects } = state;
        return Array.from({ length: months }, (_, i) => {
            const f = (i + 1) / months;
            return {
                month: i + 1,
                prospects: Math.round(prospects * f),
                leads: Math.round(leads * f),
                customers: Math.round(customers * f),
            };
        });
    }

    function renderChart() {
        const host = els.chart;
        const width = host.clientWidth;
        const height = host.clientHeight;
        if (!width || !height) return;

        const { top, right, bottom, left } = CHART.margin;
        const innerW = width - left - right;
        const innerH = height - top - bottom;
        const max = Math.max(state.prospects, 1);
        const n = state.months;
        const step = innerH / (n - CHART.pad + 2 * CHART.pad);
        const barH = step * (1 - CHART.pad);
        const offset = top + CHART.pad * step;
        const x = (v) => left + (v / max) * innerW;
        const data = monthData();
        const people = width < 480 ? '' : ` ${t('people')}`;

        let grid = '';
        let xAxis = '';
        niceTicks(max).forEach((v) => {
            const px = x(v).toFixed(2);
            grid += `<line x1="${px}" x2="${px}" y1="${top}" y2="${top + innerH}"/>`;
            xAxis += `<line x1="${px}" x2="${px}" y1="${top + innerH}" y2="${top + innerH + 5}"/>` +
                `<text x="${px}" y="${top + innerH + 17}" text-anchor="middle">${v}${people}</text>`;
        });

        let yAxis = '';
        let rows = '';
        data.forEach((d, i) => {
            const y = offset + i * step;
            const cy = (y + barH / 2).toFixed(2);
            yAxis += `<line x1="${left - 5}" x2="${left}" y1="${cy}" y2="${cy}"/>` +
                `<text x="${left - 9}" y="${cy}" text-anchor="end" dominant-baseline="central">${d.month}</text>`;
            const bar = (cls, value) =>
                `<rect class="bar bar-${cls}" x="${left}" y="${y.toFixed(2)}" width="${Math.max(0, x(value) - left).toFixed(2)}" height="${barH.toFixed(2)}" style="animation-delay:${i * 60}ms"/>`;
            rows += `<g class="row" data-i="${i}">` +
                `<rect class="hit" x="${left}" y="${(y - (step - barH) / 2).toFixed(2)}" width="${innerW}" height="${step.toFixed(2)}"/>` +
                bar('prospects', d.prospects) + bar('leads', d.leads) + bar('customers', d.customers) + '</g>';
        });

        const titleY = top + innerH / 2;
        const svg = `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" aria-hidden="true">` +
            `<g class="grid">${grid}</g>` +
            `<g class="axis"><line x1="${left}" x2="${left}" y1="${top}" y2="${top + innerH}"/>` +
            `<line x1="${left}" x2="${left + innerW}" y1="${top + innerH}" y2="${top + innerH}"/>${yAxis}${xAxis}</g>` +
            `<text class="axis-title" transform="translate(${left - 30} ${titleY}) rotate(-90)" text-anchor="middle">${t('months')}</text>` +
            `<g class="bars">${rows}</g></svg>`;

        const old = host.querySelector('svg');
        if (old) old.remove();
        host.insertAdjacentHTML('afterbegin', svg);

        host.classList.toggle('intro', !introPlayed);
        introPlayed = true;

        host.setAttribute('aria-label',
            `${t('prospects')}: ${state.prospects}, ${t('leads')}: ${state.leads}, ${t('customers')}: ${state.customers}`);
    }

    /* ---------- Tooltip ---------- */

    function showTooltip(event) {
        const row = event.target.closest('.row');
        if (!row) return hideTooltip();

        const d = monthData()[+row.dataset.i];
        const tip = els.tooltip;
        tip.innerHTML = `${t('month')} #${d.month}<br>${t('prospects')}: ${d.prospects}<br>` +
            `${t('leads')}: ${d.leads}<br>${t('customers')}: ${d.customers}`;

        const box = els.chart.getBoundingClientRect();
        const px = event.clientX - box.left;
        const py = event.clientY - box.top;
        const flip = px + 14 + tip.offsetWidth > box.width;
        tip.classList.toggle('flip', flip);
        tip.style.left = `${flip ? px - 14 - tip.offsetWidth : px + 14}px`;
        tip.style.top = `${py}px`;
        tip.classList.add('visible');
    }

    function hideTooltip() {
        els.tooltip.classList.remove('visible');
    }

    /* ---------- i18n ---------- */

    function fillLanguageOptions() {
        els.language.innerHTML = Object.entries(LANGS)
            .map(([code, l]) => `<option value="${code}">${l.label}</option>`).join('');
        els.language.value = state.lang;
    }

    function fillCurrencyOptions() {
        const current = els.currency.value || 'USD';
        els.currency.innerHTML = CURRENCIES
            .map((c) => `<option value="${c.code}">${c.symbol} ${c.name[state.lang]}</option>`).join('');
        els.currency.value = current;
    }

    function applyCurrency() {
        const cur = CURRENCIES.find((c) => c.code === els.currency.value) || CURRENCIES[0];
        document.querySelectorAll('[data-currency-symbol]').forEach((el) => { el.textContent = cur.symbol; });
    }

    function applyLanguage() {
        document.documentElement.lang = state.lang;
        document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
        els.flag.innerHTML = flagSvg(state.lang);
        fillCurrencyOptions();
        applyCurrency();
        els.startText.textContent = formatDate(els.start.value);
        els.endText.textContent = formatDate(els.end.value);
    }

    /* ---------- Update loop ---------- */

    function update() {
        els.end.min = els.start.value;
        els.startText.textContent = formatDate(els.start.value);
        els.endText.textContent = formatDate(els.end.value);
        calculate();
        setSliderVisuals();
        renderStats();
        renderChart();
    }

    /* ---------- Events ---------- */

    ['revenue', 'aov', 'leadRate', 'prospectRate', 'start', 'end'].forEach((id) => {
        els[id].addEventListener('input', update);
    });

    [els.start, els.end].forEach((input) => {
        input.addEventListener('click', () => {
            try { input.showPicker(); } catch (_) { /* not supported */ }
        });
    });

    els.currency.addEventListener('change', applyCurrency);

    els.language.addEventListener('change', () => {
        state.lang = els.language.value;
        applyLanguage();
        update();
    });

    els.chart.addEventListener('mousemove', showTooltip);
    els.chart.addEventListener('mouseleave', hideTooltip);

    new ResizeObserver(() => renderChart()).observe(els.chart);

    /* ---------- Init ---------- */

    fillLanguageOptions();
    applyLanguage();
    update();
})();
