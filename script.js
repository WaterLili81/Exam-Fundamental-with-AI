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
            month: 'Month',
            count: 'Number of people',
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
            month: 'Месец',
            count: 'Брой души',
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

    const SERIES = [
        { key: 'prospects', color: '#6b7485' },
        { key: 'leads', color: '#8690a2' },
        { key: 'customers', color: '#c0c6d5' },
    ];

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

    function niceScale(max) {
        const raw = max / 5;
        const mag = Math.pow(10, Math.floor(Math.log10(raw)));
        const f = raw / mag;
        const step = Math.max(1, Math.ceil((f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * mag));
        const top = Math.ceil(max / step) * step;
        const ticks = [];
        for (let v = 0; v <= top; v += step) ticks.push(v);
        return { ticks, top };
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

        const narrow = width < 480;
        const left = narrow ? 52 : 84;
        const right = narrow ? 36 : 52;
        const top = 44;
        const bottom = 42;
        const innerW = width - left - right;
        const innerH = height - top - bottom;

        const data = monthData();
        const scale = niceScale(Math.max(state.prospects, 1));
        const x = (v) => left + (v / scale.top) * innerW;
        const rowH = innerH / data.length;
        const barH = rowH * 0.7;

        const grid = scale.ticks.map((v) => {
            const px = x(v).toFixed(1);
            return `<line class="tick-line" x1="${px}" x2="${px}" y1="${top}" y2="${top + innerH}"/>` +
                `<text class="tick-label" x="${px}" y="${top + innerH + 16}" text-anchor="middle">${fmtInt(v)}</text>`;
        }).join('');

        const legendY = 17;
        let lx = left;
        const legend = SERIES.map((s) => {
            const label = t(s.key);
            const item = `<circle cx="${lx + 4}" cy="${legendY}" r="4" fill="${s.color}"/>` +
                `<text class="legend-label" x="${lx + 13}" y="${legendY}" dominant-baseline="central">${label}</text>`;
            lx += label.length * 6.6 + 36;
            return item;
        }).join('');

        const rows = data.map((d, i) => {
            const rowTop = top + i * rowH;
            const y = rowTop + (rowH - barH) / 2;
            const label = narrow ? `${t('month').charAt(0)}${d.month}` : `${t('month')} ${d.month}`;
            const bars = SERIES.map((s) => {
                const w = Math.max(3, x(d[s.key]) - left);
                return `<rect class="bar" fill="${s.color}" x="${left}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${barH.toFixed(1)}" rx="4" style="animation-delay:${i * 70}ms"/>`;
            }).join('') +
                `<text class="value" x="${(x(d.prospects) + 8).toFixed(1)}" y="${(y + barH / 2).toFixed(1)}" dominant-baseline="central">${fmtInt(d.prospects)}</text>`;
            return `<g class="row" data-i="${i}">` +
                `<rect class="band" x="0" y="${rowTop.toFixed(1)}" width="${width}" height="${rowH.toFixed(1)}"/>` +
                `<text class="month" x="${left - 14}" y="${(rowTop + rowH / 2).toFixed(1)}" text-anchor="end" dominant-baseline="central">${label}</text>` +
                bars + '</g>';
        }).join('');

        const svg = `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" aria-hidden="true">` +
            `<g class="legend">${legend}</g>` +
            `<g class="grid">${grid}</g>` +
            `<line class="axis-line" x1="${left}" x2="${left}" y1="${top}" y2="${top + innerH}"/>` +
            `<text class="caption" x="${(left + innerW / 2).toFixed(1)}" y="${height - 6}" text-anchor="middle">${t('count')}</text>` +
            `<g class="rows">${rows}</g></svg>`;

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
        tip.innerHTML = `<div class="tooltip-title">${t('month')} ${d.month}</div>` +
            SERIES.map((s) =>
                `<div class="tooltip-row"><i style="background:${s.color}"></i><span>${t(s.key)}</span><b>${fmtInt(d[s.key])}</b></div>`
            ).join('');

        const box = els.chart.getBoundingClientRect();
        const band = row.querySelector('.band').getBoundingClientRect();
        const px = event.clientX - box.left;
        const flip = px + 18 + tip.offsetWidth > box.width;
        tip.style.left = `${flip ? px - 18 - tip.offsetWidth : px + 18}px`;
        tip.style.top = `${band.top + band.height / 2 - box.top}px`;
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
