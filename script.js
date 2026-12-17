(() => {
    'use strict';

    const LANGS = {
        en: { label: 'English' },
        bg: { label: 'Български' },
        de: { label: 'Deutsch' },
        es: { label: 'Español' },
        fr: { label: 'Français' },
        it: { label: 'Italiano' },
        ru: { label: 'Русский' },
    };

    const STRINGS = {
        de: {
            language: 'Sprache',
            currency: 'Währung',
            campaignStart: 'Kampagnenstart',
            campaignEnd: 'Kampagnenende',
            totalRevenue: 'Gesamtumsatz',
            avgOrderValue: 'Durchschn. Bestellwert',
            prospects: 'Kontakte',
            leads: 'Potenzielle Kunden',
            customers: 'Kunden',
            leadRate: 'Antwortquote potenzielle Kunden',
            prospectRate: 'Antwortquote Kontakte',
            month: 'Monat',
            count: 'Anzahl Personen',
        },
        es: {
            language: 'Idioma',
            currency: 'Moneda',
            campaignStart: 'Inicio de campaña',
            campaignEnd: 'Fin de campaña',
            totalRevenue: 'Ingresos totales',
            avgOrderValue: 'Valor medio del pedido',
            prospects: 'Contactos',
            leads: 'Clientes potenciales',
            customers: 'Clientes',
            leadRate: 'Tasa de respuesta de clientes potenciales',
            prospectRate: 'Tasa de respuesta de contactos',
            month: 'Mes',
            count: 'Número de personas',
        },
        fr: {
            language: 'Langue',
            currency: 'Devise',
            campaignStart: 'Début de la campagne',
            campaignEnd: 'Fin de la campagne',
            totalRevenue: "Chiffre d'affaires total",
            avgOrderValue: 'Panier moyen',
            prospects: 'Prospects',
            leads: 'Leads',
            customers: 'Clients',
            leadRate: 'Taux de réponse des leads',
            prospectRate: 'Taux de réponse des prospects',
            month: 'Mois',
            count: 'Nombre de personnes',
        },
        it: {
            language: 'Lingua',
            currency: 'Valuta',
            campaignStart: 'Inizio campagna',
            campaignEnd: 'Fine campagna',
            totalRevenue: 'Fatturato totale',
            avgOrderValue: 'Valore medio ordine',
            prospects: 'Contatti',
            leads: 'Potenziali clienti',
            customers: 'Clienti',
            leadRate: 'Tasso di risposta dei potenziali clienti',
            prospectRate: 'Tasso di risposta dei contatti',
            month: 'Mese',
            count: 'Numero di persone',
        },
        ru: {
            language: 'Язык',
            currency: 'Валюта',
            campaignStart: 'Начало кампании',
            campaignEnd: 'Конец кампании',
            totalRevenue: 'Общий оборот',
            avgOrderValue: 'Средний чек',
            prospects: 'Контакты',
            leads: 'Потенциальные клиенты',
            customers: 'Клиенты',
            leadRate: 'Процент ответов от потенциальных клиентов',
            prospectRate: 'Процент ответов от контактов',
            month: 'Месяц',
            count: 'Количество человек',
        },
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
        de: ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'],
        es: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sept', 'oct', 'nov', 'dic'],
        fr: ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'],
        it: ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'],
        ru: ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'],
        en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
        bg: ['Яну', 'Фев', 'Мар', 'Апр', 'Май', 'Юни', 'Юли', 'Авг', 'Сеп', 'Окт', 'Ное', 'Дек'],
    };

    const NUMBER_LOCALE = { en: 'en-US', bg: 'bg-BG', de: 'de-DE', es: 'es-ES', fr: 'fr-FR', it: 'it-IT', ru: 'ru-RU' };

    const CURRENCIES = [
        {
            code: 'USD', symbol: '$',
            name: { en: 'US Dollar', bg: 'Щатски долар', de: 'US-Dollar', es: 'Dólar estadounidense', fr: 'Dollar américain', it: 'Dollaro statunitense', ru: 'Доллар США' },
        },
        {
            code: 'EUR', symbol: '€',
            name: { en: 'Euro', bg: 'Евро', de: 'Euro', es: 'Euro', fr: 'Euro', it: 'Euro', ru: 'Евро' },
        },
        {
            code: 'GBP', symbol: '£',
            name: { en: 'British Pound', bg: 'Британска лира', de: 'Britisches Pfund', es: 'Libra esterlina', fr: 'Livre sterling', it: 'Sterlina britannica', ru: 'Фунт стерлингов' },
        },
        {
            code: 'BGN', symbol: 'лв.',
            name: { en: 'Bulgarian Lev', bg: 'Български лев', de: 'Bulgarischer Lew', es: 'Lev búlgaro', fr: 'Lev bulgare', it: 'Lev bulgaro', ru: 'Болгарский лев' },
        },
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

    const FLAGS = {
        bg: '<svg viewBox="0 0 24 16"><rect width="24" height="16" fill="#fff"/>' +
            '<rect y="5.33" width="24" height="5.34" fill="#00966e"/>' +
            '<rect y="10.67" width="24" height="5.33" fill="#d62612"/></svg>',
        de: '<svg viewBox="0 0 24 16"><rect width="24" height="5.34" fill="#000"/>' +
            '<rect y="5.33" width="24" height="5.34" fill="#dd0000"/>' +
            '<rect y="10.67" width="24" height="5.33" fill="#ffce00"/></svg>',
        es: '<svg viewBox="0 0 24 16"><rect width="24" height="16" fill="#aa151b"/>' +
            '<rect y="4" width="24" height="8" fill="#f1bf00"/></svg>',
        fr: '<svg viewBox="0 0 24 16"><rect width="8.02" height="16" fill="#0055a4"/>' +
            '<rect x="8" width="8.02" height="16" fill="#fff"/>' +
            '<rect x="16" width="8" height="16" fill="#ef4135"/></svg>',
        it: '<svg viewBox="0 0 24 16"><rect width="8.02" height="16" fill="#009246"/>' +
            '<rect x="8" width="8.02" height="16" fill="#fff"/>' +
            '<rect x="16" width="8" height="16" fill="#ce2b37"/></svg>',
        ru: '<svg viewBox="0 0 24 16"><rect width="24" height="5.34" fill="#fff"/>' +
            '<rect y="5.33" width="24" height="5.34" fill="#0039a6"/>' +
            '<rect y="10.67" width="24" height="5.33" fill="#d52b1e"/></svg>',
    };

    function flagSvg(lang) {
        if (FLAGS[lang]) return FLAGS[lang];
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
        [[els.leadRate, els.leadRateValue], [els.prospectRate, els.prospectRateValue]].forEach(([input, bubble]) => {
            const min = +input.min;
            const max = +input.max;
            const ratio = ((input.value - min) / (max - min)).toFixed(4);
            input.style.setProperty('--r', ratio);
            bubble.style.left = `calc(11px + (100% - 22px) * ${ratio})`;
            bubble.textContent = `${num(input.value).toFixed(2)}%`;
        });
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
        const share = (v) => fmtPct(d.prospects ? (v / d.prospects) * 100 : 0);
        const tip = els.tooltip;
        tip.innerHTML = `<div class="tooltip-head">${t('month')} ${d.month}</div>` +
            SERIES.map((s) =>
                `<div class="tooltip-row"><i style="background:${s.color}"></i><span>${t(s.key)}</span><b>${fmtInt(d[s.key])}</b><em>${share(d[s.key])}</em></div>`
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
