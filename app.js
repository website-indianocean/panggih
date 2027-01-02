/* Pencil (Ganti) and trash (Hapus) icons for the cart cards and the package modal's chosen rows. */
const ICON_EDIT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>';
const ICON_TRASH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>';
/* Persistent shell and scoped page lifecycle. */
(() => {
    'use strict';
    const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], main = $('#main'), header = $('#header'), nav = $('#navigation'), menu = $('#menu-toggle'), dialog = $('#dialog'), body = $('#dialog-body');
    const routes = window.PamasidiRoutes || {}, reduced = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false }, wa = 'https://wa.me/6287869336472';
    let scope, observer, galleryItems = [], galleryIndex = 0, previousFocus = null, restoring = true, activeURL = location.href, frame = 0;
    const get = k => { try {
        return sessionStorage.getItem(k);
    }
    catch {
        return null;
    } }, put = (k, v) => { try {
        sessionStorage.setItem(k, v);
    }
    catch { } };
    const routeName = url => new URL(url, location.href).pathname.split('/').pop() || 'index.html', key = url => 'pamasidi-scroll:' + new URL(url).pathname + new URL(url).search + new URL(url).hash;
    const scrollToY = y => window.scrollTo(0, Math.max(0, Number(y) || 0));
    let restoreToken = 0;
    function save() { if (!restoring)
        put(key(activeURL), String(scrollY)); }
    function updateChapters() { const links = $$('.chapter-index a', main); if (!links.length)
        return; const top = header.getBoundingClientRect().bottom + Math.min(160, innerHeight * .22); let active = null; for (const link of links) {
        const section = document.getElementById(link.hash.slice(1));
        if (section && section.getBoundingClientRect().top <= top)
            active = link;
    } for (const link of links) {
        if (link === active)
            link.setAttribute('aria-current', 'location');
        else
            link.removeAttribute('aria-current');
    } }
    let topMotion = null;
    function topButton() {
        updateChapters();
        header.classList.toggle('scrolled', scrollY > (main.dataset.page === 'index.html' ? 8 : 32));
        const top = $('#top'), length = Math.max(0, document.documentElement.scrollHeight - innerHeight), threshold = Math.min(300, Math.max(120, innerHeight * .35), Math.max(24, length * .45));
        if (!top)
            return;
        const show = length >= 24 && scrollY >= threshold && !dialog.open && !nav.classList.contains('open');
        if (top.dataset.shown === String(show))
            return;
        top.dataset.shown = String(show);
        const from = top.hidden ? 0 : Number(getComputedStyle(top).opacity);
        topMotion?.cancel();
        topMotion = null;
        if (show)
            top.hidden = false;
        else if (top.hidden)
            return;
        top.inert = !show;
        if (reduced.matches || !top.animate) {
            top.hidden = !show;
            return;
        }
        const a = top.animate([{ opacity: from, translate: show && from === 0 ? '0 12px' : '0 0' }, { opacity: show ? 1 : 0, translate: show ? '0 0' : '0 12px' }], { duration: show ? 540 : 480, delay: show ? 120 : 0, easing: 'cubic-bezier(.25,.68,.25,1)', fill: 'both' });
        topMotion = a;
        a.onfinish = () => { if (topMotion === a) {
            top.hidden = !show;
            topMotion = null;
            a.cancel();
        } };
    }
    function restore(y, hash = '', after = () => { }) { const token = ++restoreToken; restoring = true; function position() { if (hash) {
        let id;
        try {
            id = decodeURIComponent(hash.slice(1));
        }
        catch {
            id = hash.slice(1);
        }
        const target = document.getElementById(id);
        if (target) {
            target.scrollIntoView({ block: 'start', behavior: 'auto' });
            return;
        }
    } scrollToY(y); } position(); requestAnimationFrame(() => { if (token !== restoreToken)
        return; position(); requestAnimationFrame(() => { if (token !== restoreToken)
        return; restoring = false; topButton(); save(); after(); }); }); }
    function updateHistory(method, url) { try {
        history[method]({}, '', url);
        return true;
    }
    catch {
        return false;
    } }
    try {
        if ('scrollRestoration' in history)
            history.scrollRestoration = 'manual';
    }
    catch { }
    ;
    window.addEventListener('scroll', () => { if (!frame)
        frame = requestAnimationFrame(() => { frame = 0; topButton(); schedulePending(); save(); }); }, { passive: true });
    window.addEventListener('pagehide', save);
    let menuMotion = null;
    const menuInert = new Map();
    function setMenu(open, instant = false) {
        const wasOpen = nav.classList.contains('open');
        if (!open && !wasOpen)
            return;
        if (open && wasOpen && menu.getAttribute('aria-expanded') === 'true')
            return;
        const prior = menuMotion;
        menuMotion = null;
        prior?.cancel();
        menu.setAttribute('aria-expanded', String(open));
        menu.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu');
        function finish() { nav.classList.remove('open'); document.documentElement.classList.remove('menu-open'); for (const [el, wasInert] of menuInert)
            el.inert = wasInert; menuInert.clear(); topButton(); }
        if (open) {
            nav.classList.add('open');
            document.documentElement.classList.add('menu-open');
            for (const el of $$('.skip,main,footer,.quick,.top-control')) {
                if (!menuInert.has(el))
                    menuInert.set(el, el.inert);
                el.inert = true;
            }
            nav.scrollTop = 0;
            nav.querySelector('a')?.focus({ preventScroll: true });
            if (!reduced.matches && nav.animate) {
                menuMotion = nav.animate([{ opacity: 0, transform: 'translateY(-8px) scale(.992)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.22,.8,.24,1)', fill: 'backwards' });
                $$('a', nav).forEach((a, i) => a.animate?.([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 120 + Math.min(i, 4) * 25, easing: 'cubic-bezier(.25,.68,.25,1)', fill: 'backwards' }));
            }
        }
        else {
            if (nav.contains(document.activeElement))
                menu.focus({ preventScroll: true });
            $$('a', nav).forEach(a => a.getAnimations?.().forEach(x => x.cancel()));
            if (instant || reduced.matches || !nav.animate || getComputedStyle(nav).position !== 'absolute') {
                finish();
                return;
            }
            const a = nav.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-8px) scale(.992)' }], { duration: 300, easing: 'cubic-bezier(.42,0,.58,1)', fill: 'forwards' });
            menuMotion = a;
            a.onfinish = () => { if (menuMotion === a) {
                menuMotion = null;
                finish();
                a.cancel();
            } };
        }
        topButton();
    }
    menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
    if (window.matchMedia) {
        const desktop = matchMedia('(min-width:961px)'), onDesktop = e => { if (e.matches)
            setMenu(false, true); };
        if (desktop.addEventListener)
            desktop.addEventListener('change', onDesktop);
        else if (desktop.addListener)
            desktop.addListener(onDesktop);
    }
    ;
    function updateNav() { $$('nav a').forEach(a => { if (routeName(a.href) === routeName(location.href))
        a.setAttribute('aria-current', 'page');
    else
        a.removeAttribute('aria-current'); }); }
    function setStagger(list, start = 0) { [...list].forEach((el, i) => el.style.setProperty('--i', String(start + i))); }
    function initBodyStagger() { setStagger(body.children); }
    /* Modal motion: one engine for every dialog. Dialog and backdrop animate together; a close
       during an open (or the reverse) plays the same animations backwards from where they are. */
    const sheetQuery = matchMedia('(max-width: 600px)');
    const motions = new WeakMap();
    function modalFrames(open) {
        const hidden = sheetQuery.matches ? { transform: 'translateY(100%)' } : { opacity: 0, transform: 'translateY(22px) scale(.975)' };
        return open ? [hidden, { opacity: 1, transform: 'none' }] : [{ opacity: 1, transform: 'none' }, hidden];
    }
    function playModal(el, open) {
        if (reduced.matches || !el.animate)
            return null;
        const options = { duration: open ? 420 : 300, easing: open ? 'cubic-bezier(.22,.8,.24,1)' : 'cubic-bezier(.42,0,.58,1)', fill: 'both' };
        const anims = [el.animate(modalFrames(open), options)];
        try {
            anims.push(el.animate([{ opacity: open ? 0 : 1 }, { opacity: open ? 1 : 0 }], { ...options, pseudoElement: '::backdrop' }));
        }
        catch { }
        return { open, anims, done: Promise.all(anims.map(a => a.finished)) };
    }
    function clearMotion(el) { motions.get(el)?.anims.forEach(a => a.cancel()); motions.delete(el); }
    function openSheet(el) {
        if (el.open) {
            if (motions.get(el)?.open !== false)
                return;
            el.close(); // a sheet still closing is ended at once, so the new one opens right away
        }
        clearMotion(el);
        typeof el.showModal === 'function' ? el.showModal() : el.setAttribute('open', '');
        const m = playModal(el, true);
        if (m)
            motions.set(el, m);
        m?.done.then(() => { if (motions.get(el) === m && m.open) clearMotion(el); }, () => { });
    }
    function closeSheet(el, instant = false) {
        const current = motions.get(el);
        if (!el.open || current?.open === false)
            return;
        if (instant || reduced.matches || !el.animate) {
            el.close();
            return;
        }
        const m = current?.open && current.anims.some(a => a.playState === 'running') ? current : null;
        const next = m ? (m.anims.forEach(a => a.reverse()), m.open = false, m) : playModal(el, false);
        motions.set(el, next);
        next.done.then(() => { if (motions.get(el) === next && !next.open && el.open)
            el.close(); }, () => { });
    }
    function finishClose() {
        if (dialog.open)
            return;
        clearMotion(dialog);
        body.replaceChildren();
        window.scrollTo(0, pageY);
        const focus = previousFocus;
        previousFocus = null;
        if (focus?.isConnected)
            focus.focus({ preventScroll: true });
        topButton();
    }
    function closeDialog(instant = false) { closeSheet(dialog, instant); }
    dialog.addEventListener('close', finishClose);
    dialog.addEventListener('cancel', e => { e.preventDefault(); closeDialog(); });
    $('.close-dialog', dialog).addEventListener('click', () => closeDialog());
    dialog.addEventListener('click', e => { if (e.target === dialog)
        closeDialog(); });
    let pageY = 0;
    function showDialog() {
        const closing = dialog.open && motions.get(dialog)?.open === false;
        if (dialog.open && !closing)
            return;
        if (!dialog.open) {
            previousFocus = document.activeElement;
            pageY = window.scrollY;
        }
        openSheet(dialog);
        window.scrollTo(0, pageY);
        topButton();
        body.scrollTop = 0;
        dialog.scrollTop = 0;
        syncPilihan();
    }
    /* Segmented controls: a thumb glides under the active option. The thumb holds an inert copy of the
       group, counter-moved, so the label turns light exactly where the thumb covers it. */
    function placeThumb(group, active) {
        if (!active)
            return;
        const set = (name, value) => group.style.setProperty(name, value);
        set('--thumb-x', active.offsetLeft + 'px');
        set('--thumb-y', active.offsetTop + 'px');
        set('--thumb-w', active.offsetWidth + 'px');
        set('--thumb-h', active.offsetHeight + 'px');
        set('--track-w', group.clientWidth + 'px');
        set('--track-h', group.clientHeight + 'px');
        if (!group.hasAttribute('data-thumb-ready'))
            requestAnimationFrame(() => group.setAttribute('data-thumb-ready', ''));
    }
    function attachThumb(group, activeSelector) {
        if (!group || group.querySelector(':scope > .thumb'))
            return;
        const ink = group.cloneNode(true);
        ink.classList.add('thumb-ink');
        for (const el of [ink, ...ink.querySelectorAll('[id]')])
            el.removeAttribute('id');
        ink.setAttribute('aria-hidden', 'true');
        ink.inert = true;
        const thumb = node('span', '', 'thumb');
        thumb.setAttribute('aria-hidden', 'true');
        thumb.append(ink);
        group.append(thumb);
        new ResizeObserver(() => placeThumb(group, group.querySelector(`:scope > ${activeSelector}`))).observe(group);
    }
    /* Team & vendor: choosing a category swaps the card list for that category's vendor page inside the same tab. */
    function showTeamStage(page, name, index) {
        body.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
        $$('.team-stage', page).forEach(stage => {
            const on = stage.dataset.stage === name && (name !== 'vendor' || stage.dataset.index === String(index));
            stage.hidden = !on;
            if (on) {
                stage.classList.remove('is-in');
                void stage.offsetWidth;
                stage.classList.add('is-in');
            }
        });
        const heading = page.querySelector('.team-stage:not([hidden]) h3');
        if (heading) {
            heading.setAttribute('tabindex', '-1');
            heading.focus({ preventScroll: true });
        }
    }
    /* The visible row under a point. A click can end on an ancestor (the gap between rows, the list) when the press and release
       land on different parts of the card, so the row is found by where the pointer was let go, not only by the click target. */
    function rowAt(x, y) {
        return $$('.team-flow .vendor-row', body).find(row => {
            const r = row.getBoundingClientRect();
            return r.width && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
        });
    }
    let pressedRow = null;
    body?.addEventListener('click', event => {
        /* A tap on the card outside its button (the rounded corners, the padding, the arrow, a gap between rows) opens the row it was pressed on or let go on. */
        const row = pressedRow;
        pressedRow = null;
        if (!event.target.closest('button, a, input, label')) {
            const target = event.target.closest('.vendor-row') || rowAt(event.clientX, event.clientY) || row;
            const rowButton = target && !target.querySelector('.sel-actions') ? target.querySelector(':scope > .vendor-pick') : null;
            if (rowButton) {
                rowButton.click();
                return;
            }
        }
        const control = event.target.closest('.team-flow [data-go]');
        if (!control) return;
        event.preventDefault();
        const flow = control.closest('.team-flow');
        const list = flow.querySelector('.team-list');
        const page = control.closest('.team-page');
        const go = control.dataset.go;
        if (go === 'list') {
            $$('.team-page', flow).forEach(p => { p.hidden = true; });
            list.hidden = false;
            list.querySelector('[data-go]')?.focus({ preventScroll: true });
        } else if (go === 'vendors' && !page) {
            const target = flow.querySelector(`.team-page[data-page="${control.dataset.cat}"]`);
            list.hidden = true;
            $$('.team-page', flow).forEach(p => { p.hidden = p !== target; });
            showTeamStage(target, 'vendors');
        } else if (go === 'vendors') {
            showTeamStage(page, 'vendors');
        } else if (go === 'vendor') {
            showTeamStage(page, 'vendor', control.dataset.index);
        }
    });
    /* Pilihan: the vendor, package option and price chosen for each category, kept in this browser.
       One vendor and one option per category. The choice shows under its category in Tim & Vendor. */
    const PILIHAN_KEY = 'pamasidi-pilihan';
    function readPilihan() {
        try { return (JSON.parse(localStorage.getItem(PILIHAN_KEY)) || []).filter(item => item.key === item.package + '|' + item.category); }
        catch { return []; }
    }
    function writePilihan(items) { try { localStorage.setItem(PILIHAN_KEY, JSON.stringify(items)); } catch { } document.dispatchEvent(new Event('pilihan-change')); }
    /* Keranjang: every choice from every package, grouped by package. Opens and closes with the same motion as the package dialog. */
    function cart() {
        const dialog = document.getElementById('cart-dialog'), list = document.getElementById('cart-list');
        if (!dialog || !list) return;
        const row = (tag, text) => Object.assign(document.createElement(tag), { textContent: text });
        const action = (label, icon, name, key) => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = icon; b.setAttribute('aria-label', label); b.title = label; b.dataset[name] = key; return b; };
        const render = () => {
            const items = readPilihan();
            const groups = [...new Set(items.map(item => item.package))];
            list.replaceChildren();
            if (!items.length)
                list.append(row('p', 'Belum ada pilihan. Pilih paket dan vendor dulu, lalu pilihannya muncul di sini.'));
            for (const pkg of groups) {
                const card = document.createElement('section');
                card.className = 'pkg-card cart-group';
                card.append(row('h3', pkg));
                for (const item of items.filter(entry => entry.package === pkg)) {
                    const line = document.createElement('div');
                    line.className = 'cart-line';
                    const text = document.createElement('div');
                    text.className = 'cart-text';
                    text.append(row('span', item.category), row('strong', `${item.vendor} · ${item.option} · ${item.amount}`));
                    const actions = document.createElement('div');
                    actions.className = 'cart-actions';
                    actions.append(action('Ganti', ICON_EDIT, 'cartChange', item.key), action('Hapus', ICON_TRASH, 'cartRemove', item.key));
                    line.append(text, actions);
                    card.append(line);
                }
                const bar = document.createElement('div');
                bar.className = 'cart-pkg-actions';
                const orders = document.createElement('div');
                orders.className = 'order-actions';
                const total = document.createElement('span');
                total.className = 'order-total';
                setTotal(total, items.filter(item => item.package === pkg));
                const reset = document.createElement('button');
                reset.type = 'button'; reset.className = 'order-btn'; reset.textContent = 'Reset pesanan';
                reset.dataset.cartPkgReset = pkg;
                const send = document.createElement('button');
                send.type = 'button'; send.className = 'order-btn order-send'; send.textContent = 'Kirim pesanan';
                send.dataset.cartPkgSend = pkg;
                orders.append(total, reset, send);
                bar.append(orders);
                card.append(bar);
                list.append(card);
            }
            setTotal(dialog.querySelector('[data-cart-total]'), items);
            dialog.querySelector('[data-cart-send]').disabled = !items.length;
            dialog.querySelector('[data-cart-clear]').disabled = !items.length;
        };
        /* Ganti: open the package it belongs to, on its Tim & Vendor page, with that category shown. */
        const openPackage = (pkg, key = null) => {
            closeSheet(dialog);
            const trigger = [...document.querySelectorAll('[data-detail]')].find(b => b.dataset.detail === pkg);
            if (!trigger) { location.href = 'packages.html'; return; }
            trigger.click();
            setTimeout(() => {
                document.querySelector('#dialog-body [data-team-open]')?.click();
                if (!key) return;
                setTimeout(() => {
                    const target = [...document.querySelectorAll('#dialog-body .vendor-row')].find(r => r.querySelector('[data-sel-key]')?.dataset.selKey === key);
                    target?.querySelector('.vendor-pick')?.click();
                }, 350);
            }, 450);
        };
        const change = key => {
            const item = readPilihan().find(entry => entry.key === key);
            if (item) openPackage(item.package, key);
        };
        on(dialog, 'click', event => {
            if (event.target === dialog) { closeSheet(dialog); return; }
            if (event.target.closest('[data-cart-close]')) { closeSheet(dialog); return; }
            if (event.target.closest('[data-cart-clear]')) { writePilihan([]); render(); syncPilihan(); return; }
            const remove = event.target.closest('[data-cart-remove]');
            if (remove) { writePilihan(readPilihan().filter(entry => entry.key !== remove.dataset.cartRemove)); render(); syncPilihan(); return; }
            const edit = event.target.closest('[data-cart-change]');
            if (edit) { change(edit.dataset.cartChange); return; }
            if (event.target.closest('[data-cart-team]')) {
                const latest = readPilihan().slice(-1)[0];
                if (latest) { openPackage(latest.package); return; }
                /* Empty cart: always clickable, so it shows the package list instead */
                closeSheet(dialog);
                const grid = document.querySelector('.package-grid');
                if (grid) grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
                else location.href = 'packages.html';
                return;
            }

            const pkgReset = event.target.closest('[data-cart-pkg-reset]');
            if (pkgReset) { writePilihan(readPilihan().filter(entry => entry.package !== pkgReset.dataset.cartPkgReset)); render(); syncPilihan(); return; }
            const pkgSend = event.target.closest('[data-cart-pkg-send]');
            if (pkgSend) {
                const pkg = pkgSend.dataset.cartPkgSend;
                const lines = readPilihan().filter(item => item.package === pkg).map(item => `- ${item.category}: ${item.vendor} · ${item.option} · ${item.amount}`);
                if (lines.length) window.open(`${wa}?text=${encodeURIComponent([`Halo, saya ingin memesan paket ${pkg}:`, ...lines].join('\n'))}`, '_blank', 'noopener');
                return;
            }
            if (event.target.closest('[data-cart-send]')) {
                const items = readPilihan();
                const groups = [...new Set(items.map(item => item.package))];
                const lines = groups.flatMap(pkg => [`Paket ${pkg}:`, ...items.filter(item => item.package === pkg).map(item => `- ${item.category}: ${item.vendor} · ${item.option} · ${item.amount}`)]);
                if (lines.length) window.open(`${wa}?text=${encodeURIComponent(['Halo, saya ingin memesan:', ...lines].join('\n'))}`, '_blank', 'noopener');
            }
        });
        const badge = document.querySelector('.cart-count');
        const bar = document.querySelector('.cart-bar');
        const barTitle = bar?.querySelector('[data-bar-title]');
        const barSub = bar?.querySelector('[data-bar-sub]');
        const updateCount = () => {
            const items = readPilihan(), n = items.length;
            if (badge) { badge.textContent = n; badge.hidden = n === 0; }
            if (!bar) return;
            bar.hidden = n === 0;
            document.body.classList.toggle('has-cart-bar', n > 0);
            barTitle.textContent = `${n} pilihan`;
            barSub.textContent = [...new Set(items.map(item => item.package))].join(', ');
        };
        updateCount();
        on(document, 'pilihan-change', updateCount);
        on(window, 'storage', updateCount);
        on(document, 'click', event => { if (event.target.closest('[data-cart-open]')) { render(); openSheet(dialog); } });
        on(dialog, 'cancel', event => { event.preventDefault(); closeSheet(dialog); });
        on(dialog, 'close', () => clearMotion(dialog));
    }
    function selectedOption(stage) {
        const label = stage?.querySelector('.opt input:checked')?.closest('.opt');
        return { option: label?.querySelector('.opt-name')?.textContent || '', amount: label?.querySelector('.opt-amt')?.textContent || '' };
    }
    const pilihKey = button => button.dataset.package + '|' + button.dataset.category;
    const pilihOf = (items, button) => items.find(item => item.key === pilihKey(button) && item.vendor === button.dataset.vendor);
    /* A new option on a chosen vendor updates its choice; clearing the option removes it. */
    function setPilihanOption(stage) {
        const button = stage?.querySelector('[data-pilih]');
        const items = readPilihan(), current = button && pilihOf(items, button);
        if (!current)
            return;
        const { option, amount } = selectedOption(stage);
        writePilihan(option ? items.map(item => item === current ? { ...item, option, amount } : item) : items.filter(item => item !== current));
    }
    /* Vendor buttons show Pilih or Batal; each category shows the choice made for it. */
    function syncPilihan() {
        const items = readPilihan();
        const mine = items.filter(item => item.package === orderPackage());
        $$('[data-chosen]', body).forEach(box => box.replaceChildren(...mine.map(chosenRow).filter(Boolean)));
        $$('.team-flow [data-pilih]', body).forEach(button => {
            const chosen = Boolean(pilihOf(items, button));
            button.disabled = !selectedOption(button.closest('.team-stage')).option;
            button.textContent = chosen ? 'Keluarkan keranjang' : 'Masukkan keranjang';
            button.classList.toggle('is-added', chosen);
        });
        $$('[data-sel-key]', body).forEach(line => {
            const item = items.find(entry => entry.key === line.dataset.selKey);
            /* A chosen category is not a card to open: its row takes no clicks and only Ganti and Hapus work. */
            const pick = line.closest('.vendor-row')?.querySelector(':scope > .vendor-pick');
            if (pick)
                pick.tabIndex = item ? -1 : 0;
            line.replaceChildren();
            if (!item)
                return;
            const text = document.createElement('span');
            text.className = 'sel-text';
            text.textContent = `${item.vendor} · ${item.option} · ${item.amount}`;
            const change = Object.assign(document.createElement('button'), { type: 'button', innerHTML: ICON_EDIT, title: 'Ganti' });
            change.setAttribute('aria-label', 'Ganti');
            change.setAttribute('data-sel-change', '');
            const remove = Object.assign(document.createElement('button'), { type: 'button', innerHTML: ICON_TRASH, title: 'Hapus' });
            remove.setAttribute('aria-label', 'Hapus');
            remove.setAttribute('data-sel-remove', '');
            const actions = document.createElement('span');
            actions.className = 'sel-actions';
            actions.append(change, remove);
            line.append(text, actions);
        });
        const chosenHere = mine.length > 0;
        $$('[data-order-bar]', body).forEach(bar => { bar.hidden = !chosenHere; });
        $$('[data-order-total]', body).forEach(el => setTotal(el, mine));
    }
    const orderPackage = () => $('.modal-title', body)?.textContent.trim() || '';
    /* Total of the choices' amounts, e.g. "Rp1.500.000" from item.amount. */
    const totalOf = items => items.reduce((sum, item) => sum + Number(String(item.amount).replace(/\D/g, '') || 0), 0);
    const rupiah = amount => 'Rp' + String(amount).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    /* Order total: a small "Total" label above the amount, both left-aligned. */
    const setTotal = (el, items) => el.replaceChildren(
        Object.assign(document.createElement('span'), { className: 'order-total-label', textContent: 'Total' }),
        Object.assign(document.createElement('span'), { className: 'order-total-amount', textContent: rupiah(totalOf(items)) }));
    /* A chosen category on the first page, under Layanan Panggih WO: a copy of its Tim & Vendor row, so arrow and Ganti/Hapus match. */
    function chosenRow(item) {
        const source = $$('.team-list .vendor-row', body).find(row => row.querySelector('[data-sel-key]')?.dataset.selKey === item.key);
        if (!source)
            return null;
        const row = source.cloneNode(true), pick = row.querySelector('.vendor-pick');
        pick.removeAttribute('data-go');
        pick.removeAttribute('data-cat');
        pick.dataset.openCat = '';
        return row;
    }
    /* Opens Tim & Vendor on one category's vendor list. Used by the first page rows and by Ganti. */
    function openCategory(title) {
        const layanan = $('[data-view="layanan"]', body), tim = $('[data-view="tim"]', body);
        if (!tim)
            return;
        if (layanan)
            layanan.hidden = true;
        tim.hidden = false;
        $$('.team-list .vendor-pick[data-go="vendors"]', tim).find(button => button.querySelector('.vendor-name')?.textContent === title)?.click();
    }
    /* Back to the category list of Tim & Vendor, where the choices are shown. */
    function showCategoryList(flow) {
        $$('.team-page', flow).forEach(page => { page.hidden = true; });
        $('.team-list', flow).hidden = false;
        body.scrollTo({ top: 0, behavior: reduced.matches ? 'auto' : 'smooth' });
    }
    /* A radio already checked when pressed is deselected by its next click. */
    body?.addEventListener('pointerdown', event => {
        pressedRow = event.target.closest?.('.vendor-row') || rowAt(event.clientX, event.clientY) || null;
        const radio = event.target.closest?.('.team-flow .opt')?.querySelector('input[type=radio]');
        if (radio)
            radio.dataset.wasChecked = String(radio.checked);
    });
    body?.addEventListener('click', event => {
        const openRow = event.target.closest('[data-open-cat]');
        if (openRow) {
            event.preventDefault();
            openCategory(openRow.querySelector('.vendor-name').textContent);
            return;
        }
        const choiceButton = event.target.closest('[data-sel-change], [data-sel-remove]');
        if (choiceButton) {
            event.preventDefault();
            if (choiceButton.hasAttribute('data-sel-remove')) {
                const key = choiceButton.closest('[data-sel-key]').dataset.selKey;
                writePilihan(readPilihan().filter(item => item.key !== key));
                syncPilihan();
            } else {
                openCategory(choiceButton.closest('.vendor-row').querySelector('.vendor-name').textContent);
            }
            return;
        }
        const orderButton = event.target.closest('[data-reset-order], [data-send-order]');
        if (orderButton) {
            event.preventDefault();
            const pkg = orderPackage();
            if (orderButton.hasAttribute('data-reset-order')) {
                writePilihan(readPilihan().filter(item => item.package !== pkg));
            } else {
                const lines = readPilihan().filter(item => item.package === pkg).map(item => `- ${item.category}: ${item.vendor} · ${item.option} · ${item.amount}`);
                if (lines.length)
                    window.open(`${wa}?text=${encodeURIComponent([`Halo, saya ingin memesan paket ${pkg}:`, ...lines].join('\n'))}`, '_blank', 'noopener');
            }
            syncPilihan();
            return;
        }
        const radio = event.target.closest('.team-flow .opt input');
        if (radio) {
            if (radio.dataset.wasChecked === 'true')
                radio.checked = false;
            delete radio.dataset.wasChecked;
            setPilihanOption(radio.closest('.team-stage'));
            syncPilihan();
            return;
        }
        const button = event.target.closest('.team-flow [data-pilih]');
        if (!button)
            return;
        event.preventDefault();
        const items = readPilihan(), current = pilihOf(items, button);
        if (current) {
            writePilihan(items.filter(item => item !== current));
        } else {
            const { option, amount } = selectedOption(button.closest('.team-stage'));
            if (!option)
                return;
            writePilihan([...items.filter(item => item.key !== pilihKey(button)), { key: pilihKey(button), vendor: button.dataset.vendor, category: button.dataset.category, package: button.dataset.package, option, amount }]);
            showCategoryList(button.closest('.team-flow'));
        }
        syncPilihan();
    });
    body?.addEventListener('change', event => {
        const radio = event.target.closest('.team-flow .opt input');
        if (radio) {
            delete radio.dataset.wasChecked;
            setPilihanOption(radio.closest('.team-stage'));
            syncPilihan();
        }
    });
    /* Layanan and Tim & Vendor are two views of one modal: the bottom button opens the team view, its back button returns. */
    let vendorPhotosLoading;
    function loadVendorPhotos() {
        if (!vendorPhotosLoading) {
            vendorPhotosLoading = Promise.all([1, 2, 3, 4].map(index => new Promise(resolve => {
                const script = document.createElement('script');
                script.src = `vendor-foto-${index}.js`;
                script.onload = () => resolve(true);
                script.onerror = () => resolve(false);
                document.head.append(script);
            })));
        }
        return vendorPhotosLoading;
    }
    function fillVendorDemo() {
        if (!window.PanggihVendorPhotosReady) {
            loadVendorPhotos().then(() => { window.PanggihVendorPhotosReady = true; fillVendorDemo(); });
            return;
        }
        const vendorPhotos = window.PanggihVendorPhotos || {};
        const photoByCategory = {
            'Pambiwara / MC': 'demo-international.webp',
            'Rias Pengantin / MUA': 'demo-bridal.webp',
            'Dekorasi': 'demo-garden.webp',
            'Foto & Video Cinematic': 'demo-details.webp',
            'Hiburan': 'demo-ballroom.webp',
            'Photobooth': 'demo-siraman.webp'
        };
        const descriptionByCategory = {
            'Pambiwara / MC': 'Ilustrasi layanan pembawa acara pernikahan, dari rangkaian seremoni hingga resepsi.',
            'Rias Pengantin / MUA': 'Ilustrasi layanan rias dan penataan pengantin untuk konsep pernikahan pilihan.',
            'Dekorasi': 'Ilustrasi dekorasi pernikahan yang dapat disesuaikan dengan tema dan lokasi acara.',
            'Foto & Video Cinematic': 'Ilustrasi dokumentasi foto dan video untuk mengabadikan momen pernikahan.',
            'Hiburan': 'Ilustrasi hiburan untuk menemani suasana acara pernikahan.',
            'Photobooth': 'Ilustrasi layanan foto tamu sebagai kenang-kenangan acara.'
        };
        $$('.team-stage[data-stage="vendors"] .vendor-pick[data-go="vendor"]', body).forEach(button => {
            const name = button.querySelector('.vendor-name')?.textContent.trim();
            if (!name || !vendorPhotos[name] || button.querySelector('.vendor-thumb')) return;
            const image = document.createElement('img');
            image.className = 'vendor-thumb';
            image.src = vendorPhotos[name];
            image.alt = '';
            image.loading = 'lazy';
            button.prepend(image);
        });
        $$('.team-stage[data-stage="vendor"]', body).forEach(stage => {
            const choice = stage.querySelector('[data-vendor][data-category]');
            const heading = [...stage.querySelectorAll('.cat-sub')].find(el => el.textContent.trim() === 'Deskripsi');
            if (!choice || !heading || stage.querySelector('.vendor-demo')) return;
            const category = choice.dataset.category;
            const card = document.createElement('div');
            card.className = 'vendor-demo';
            const figure = document.createElement('figure');
            const img = document.createElement('img');
            img.src = vendorPhotos[choice.dataset.vendor] || photoByCategory[category] || 'demo-heritage.webp';
            img.alt = `Foto ilustrasi demo untuk ${choice.dataset.vendor}, kategori ${category}`;
            img.loading = 'lazy';
            const caption = document.createElement('figcaption');
            caption.textContent = 'Foto ilustrasi AI · profil dan karya demo';
            figure.append(img, caption);
            const info = document.createElement('div');
            const badge = document.createElement('span');
            badge.className = 'vendor-demo-label';
            badge.textContent = 'Profil demo';
            const role = document.createElement('strong');
            role.textContent = category;
            const desc = document.createElement('p');
            desc.textContent = descriptionByCategory[category] || 'Ilustrasi layanan pernikahan untuk kebutuhan acara Anda.';
            const note = document.createElement('p');
            note.textContent = 'Informasi ini hanya contoh. Detail layanan dan ketersediaan perlu dikonfirmasi.';
            info.append(badge, role, desc, note);
            card.append(figure, info);
            heading.after(card);
        });
    }
    function enhanceDetail() {
        fillVendorDemo();
        const views = $$('[data-view]', body);
        function showView(name) {
            views.forEach(view => { view.hidden = view.dataset.view !== name; });
            setStagger($$('.pkg-card', $(`[data-view="${name}"]`, body)));
            body.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
        }
        views.forEach(view => setStagger($$('.pkg-card', view)));
        $('[data-team-open]', body)?.addEventListener('click', () => showView('tim'));
        $('[data-team-back]', body)?.addEventListener('click', () => showView('layanan'));
        const amount = $('[data-price-amount]', body), seg = $('.seg', body);
        if (seg && amount) {
            attachThumb(seg, '[aria-pressed="true"]');
            const buttons = $$(':scope > button', seg), format = v => 'Rp' + String(v).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
            buttons.forEach(b => on(b, 'click', () => {
                if (b.getAttribute('aria-pressed') === 'true')
                    return;
                buttons.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
                placeThumb(seg, b);
                const apply = () => { amount.textContent = format(b.dataset.amount); };
                if (reduced.matches || !amount.animate) {
                    apply();
                    return;
                }
                const out = amount.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, easing: 'ease-in', fill: 'forwards' });
                out.onfinish = () => { apply(); out.cancel(); amount.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: 'cubic-bezier(.42,0,.58,1)' }); };
            }));
        }
    }
    function node(tag, text, cls) { const el = document.createElement(tag); el.textContent = text; if (cls)
        el.className = cls; if (/^(a|button)$/.test(tag) && /[↗←→]/.test(text)) {
        const paths = { '↗': 'M6 18 18 6M7 6h11v11', '←': 'M20 12H4m6-6-6 6 6 6', '→': 'M4 12h16m-6-6 6 6-6 6' };
        el.replaceChildren();
        for (const part of text.split(/([↗←→])/)) {
            if (!paths[part]) {
                el.append(document.createTextNode(part));
                continue;
            }
            const wrap = document.createElement('span');
            wrap.className = 'inline-icon';
            const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
            for (const [k, v] of Object.entries({ class: 'ui-icon', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.8', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true', focusable: 'false' }))
                svg.setAttribute(k, v);
            const path = document.createElementNS(svg.namespaceURI, 'path');
            path.setAttribute('d', paths[part]);
            svg.append(path);
            wrap.append(svg);
            el.append(wrap);
        }
    } return el; }
    function cleanup() { scope?.abort(); observer?.disconnect(); pendingUnits.clear(); activeUnits.clear(); cancelAnimationFrame(revealFrame); revealFrame = 0; main.getAnimations?.({ subtree: true }).forEach(a => a.cancel()); galleryItems = []; }
    function on(el, event, fn) { el?.addEventListener(event, fn, { signal: scope.signal }); }
    // Intercept only same-directory HTTP(S) links. Local ZIP files and restricted
    // previews must retain ordinary anchor navigation, even without History API.
    function local(u) { return /^https?:$/.test(location.protocol) && u.origin === location.origin && Object.prototype.hasOwnProperty.call(routes, routeName(u)) && u.pathname.slice(0, u.pathname.lastIndexOf('/') + 1) === location.pathname.slice(0, location.pathname.lastIndexOf('/') + 1); }
    function navigate(url, pop = false) { const u = new URL(url, location.href), name = routeName(u), page = routes[name]; if (!page)
        return false; if (!pop && u.href === activeURL) {
        setMenu(false);
        return true;
    } save(); if (!pop && !updateHistory('pushState', u.href))
        return false; try {
        restoring = true;
        document.documentElement.classList.remove('shell-enter');
        setMenu(false, true);
        closeDialog(true);
        cleanup();
        resetUnits(footer);
        activeURL = location.href;
        document.documentElement.classList.toggle('motion-boot', !reduced.matches);
        main.innerHTML = page.html;
        main.dataset.page = name;
        document.title = page.title;
        const desc = $('meta[name=description]'), og = $('meta[property="og:title"]');
        if (desc)
            desc.content = page.description || page.title;
        if (og)
            og.content = page.title;
        const ogDescription = $('meta[property="og:description"]');
        if (ogDescription)
            ogDescription.content = page.description || page.title;
        updateNav();
        const saved = pop ? get(key(activeURL)) : null;
        const y = saved !== null ? Number(saved) : 0;
        init();
        restore(y, saved === null ? u.hash : '', reveals);
        return true;
    }
    catch (error) {
        console.error('Panggih route fallback', error);
        put('pamasidi-next-document', u.href);
        location.replace(u.href);
        return true;
    } }
    document.addEventListener('click', e => { const a = e.target.closest?.('a[href]'); if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || (a.target && a.target !== '_self') || a.hasAttribute('download'))
        return; const u = new URL(a.href, location.href); if (!local(u)) {
        if (u.protocol === 'file:' && location.protocol === 'file:' && routes[routeName(u)])
            put('pamasidi-next-document', u.href);
        if (nav.contains(a))
            setMenu(false);
        return;
    } if (u.pathname === location.pathname && u.search === location.search && u.hash) {
        setMenu(false);
        if (a.closest('.chapter-index') && !reduced.matches) {
            const target = document.getElementById(u.hash.slice(1));
            if (target) {
                e.preventDefault();
                save();
                if (u.href !== location.href && updateHistory('pushState', u.href))
                    activeURL = location.href;
                target.scrollIntoView({ block: 'start', behavior: 'smooth' });
            }
        }
        return;
    } if (navigate(u.href))
        e.preventDefault();
    else {
        put('pamasidi-next-document', u.href);
        setMenu(false);
    } });
    window.addEventListener('popstate', () => { if (!/^https?:$/.test(location.protocol))
        return; const before = new URL(activeURL), now = new URL(location.href); if (before.pathname === now.pathname && before.search === now.search) {
        save();
        activeURL = location.href;
        const saved = get(key(activeURL));
        restore(Number(saved || 0), saved === null ? now.hash : '', () => registerReveals());
        return;
    } if (!navigate(location.href, true))
        location.reload(); });
    window.addEventListener('hashchange', () => { activeURL = location.href; save(); });
    let topFrame = 0;
    function stopScrollToTop() { cancelAnimationFrame(topFrame); topFrame = 0; }
    function scrollToTop() {
        stopScrollToTop();
        const from = scrollY, started = performance.now(), duration = reduced.matches ? 0 : Math.min(900, 280 + from * .1);
        const frame = now => {
            const t = duration ? Math.min(1, (now - started) / duration) : 1;
            window.scrollTo(0, from * Math.pow(1 - t, 3));
            topFrame = t < 1 ? requestAnimationFrame(frame) : 0;
        };
        topFrame = requestAnimationFrame(frame);
    }
    for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown'])
        window.addEventListener(type, stopScrollToTop, { passive: true });
    $('#top').addEventListener('click', scrollToTop);
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) {
        setMenu(false);
        menu.focus();
    } if (e.key === 'Tab' && nav.classList.contains('open')) {
        const links = [menu, ...$$('a', nav)], first = links[0], last = links.at(-1);
        if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
        }
        else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
        }
    } if (e.key === 'Tab' && dialog.open && !confirmDialog.open) {
        const items = $$('button:not([disabled]),a[href],[tabindex]:not([tabindex="-1"])', dialog).filter(el => el.tabIndex >= 0 && !el.closest('[inert],[hidden]') && el.getClientRects().length);
        if (items.length) {
            const first = items[0], last = items.at(-1), inside = dialog.contains(document.activeElement);
            if (e.shiftKey && (!inside || document.activeElement === first)) {
                e.preventDefault();
                last.focus();
            }
            else if (!e.shiftKey && (!inside || document.activeElement === last)) {
                e.preventDefault();
                first.focus();
            }
        }
    } if (dialog.open && galleryItems.length && $('#gallery-prev', body)) {
        if (e.key === 'ArrowLeft')
            renderGallery(galleryIndex - 1);
        if (e.key === 'ArrowRight')
            renderGallery(galleryIndex + 1);
    } });
    /* Viewport-aware reveal lifecycle. Entry is measured after scroll restoration.
       Only units intersecting the unobscured viewport animate; others wait. */
    const revealed = new WeakSet(), pendingUnits = new Set(), activeUnits = new Set(), motionSelector = '[data-appear]';
    const footer = $('footer'), roots = () => [main, footer];
    const revealTiming = { duration: 1000, delay: 240, easing: 'cubic-bezier(.25,.68,.25,1)', fill: 'backwards' };
    const exitTiming = { duration: 680, delay: 0, easing: 'cubic-bezier(.42,0,.58,1)', fill: 'forwards' };
    let revealFrame = 0;
    function eligible(el) {
        if (!el.isConnected || el.closest('[hidden],noscript,[data-leaving]'))
            return false;
        const details = el.closest('details:not([open])');
        if (details && !el.closest('summary'))
            return false;
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0;
    }
    function visible(el, exit = false) {
        if (!eligible(el))
            return false;
        const r = el.getBoundingClientRect(), h = header.getBoundingClientRect();
        const fixedHeader = getComputedStyle(header).position;
        // Content behind the sticky navbar is not part of the usable viewport.
        let left = Math.max(0, r.left), right = Math.min(innerWidth, r.right), top = Math.max(0, (/sticky|fixed/.test(fixedHeader) ? h.bottom : 0), r.top), bottom = Math.min(innerHeight, r.bottom);
        for (let parent = el.parentElement; parent && parent !== document.body; parent = parent.parentElement) {
            const style = getComputedStyle(parent), clipX = /hidden|clip|scroll|auto/.test(style.overflowX), clipY = /hidden|clip|scroll|auto/.test(style.overflowY);
            if (!clipX && !clipY)
                continue;
            const box = parent.getBoundingClientRect();
            if (clipX) {
                left = Math.max(left, box.left + parent.clientLeft);
                right = Math.min(right, box.left + parent.clientLeft + parent.clientWidth);
            }
            if (clipY) {
                top = Math.max(top, box.top + parent.clientTop);
                bottom = Math.min(bottom, box.top + parent.clientTop + parent.clientHeight);
            }
        }
        return right - left > 0 && bottom - top >= Math.min(exit ? 24 : 44, r.height * (exit ? .15 : .30));
    }
    function playReveal(el, frames, timing, start) { const animation = el.animate(frames, timing); animation.id = "pamasidi-reveal"; if (start !== null)
        animation.startTime = start; return animation; }
    function cancelReveal(el) { el.getAnimations?.().filter(a => a.id === 'pamasidi-reveal').forEach(a => a.cancel()); }
    function motionFrames(el) {
        // Do not transform shadow-bearing card shells, even during a reveal.
        if (el.matches('.package-preview a,.gallery-item,.chapter-index a,.collection,.package-card,.journey>div,.consult,.contact-grid article'))
            return [{ opacity: 0 }, { opacity: 1 }];
        if (el.dataset.appear === 'hero-photo')
            return [{ opacity: 0, transform: 'scale(1.018)' }, { opacity: 1, transform: 'none' }];
        if (el.dataset.appear === 'media')
            return [{ opacity: 0, transform: 'translate3d(0,14px,0) scale(1.02)' }, { opacity: 1, transform: 'none' }];
        if (el.matches('h1,h2,h3'))
            return [{ opacity: 0, transform: 'translate3d(0,14px,0)' }, { opacity: 1, transform: 'none' }];
        return [{ opacity: 0, transform: 'translateY(12px) scale(.99)' }, { opacity: 1, transform: 'none' }];
    }
    function currentFrame(el, reference) { const style = getComputedStyle(el); return Object.fromEntries(Object.keys(reference).map(key => [key, key === 'clipPath' && style[key] === 'none' ? motionFrames(el)[1][key] : style[key]])); }
    function animateUnit(el, instant = false, start = document.timeline?.currentTime ?? null, kind = 'dynamic', checked = false) {
        if (!checked && !eligible(el))
            return;
        const reversing = el.dataset.revealMode === 'exit', frames = motionFrames(el), from = reversing ? currentFrame(el, frames[0]) : frames[0];
        cancelReveal(el);
        revealed.add(el);
        pendingUnits.delete(el);
        el.classList.remove('motion-pending', 'media-pending');
        // Static content settles once per page. Explicitly reset dynamic states (slides, filters, wizard).
        if (el.dataset.appearRepeat === 'scroll' && roots().some(root => root.contains(el)))
            activeUnits.add(el);
        else
            observer?.unobserve(el);
        el.dataset.revealMode = kind;
        if (instant || reduced.matches || !el.animate)
            return;
        playReveal(el, [from, frames[1]], reversing ? { ...revealTiming, delay: 0 } : revealTiming, start);
    }
    function revealElement(el, instant = false, start = document.timeline?.currentTime ?? null, kind = 'dynamic', checked = false) { if (!revealed.has(el) || el.dataset.revealMode === 'exit')
        animateUnit(el, instant, start, kind, checked); }
    function markPending(el) { pendingUnits.add(el); el.dataset.revealMode = 'scroll'; el.classList.add(el.dataset.appear === 'media' ? 'media-pending' : 'motion-pending'); observer?.observe(el); }
    function exitUnit(el, start, checked = false) {
        if (el.dataset.revealMode === 'exit' || el.contains(document.activeElement) || (!checked && !eligible(el)) || !el.animate)
            return;
        const frames = motionFrames(el), from = currentFrame(el, frames[0]);
        cancelReveal(el);
        el.dataset.revealMode = 'exit';
        revealed.delete(el);
        const animation = playReveal(el, [from, frames[0]], exitTiming, start);
        animation.onfinish = () => { if (el.dataset.revealMode !== 'exit')
            return; activeUnits.delete(el); markPending(el); animation.cancel(); };
    }
    function registerReveals(kind = 'dynamic') {
        if (restoring)
            return;
        const ready = [];
        for (const root of roots())
            for (const el of $$(motionSelector, root)) {
                if (revealed.has(el) || el.dataset.revealMode === 'exit' || !eligible(el))
                    continue;
                if (reduced.matches || !el.animate || visible(el))
                    ready.push([el, pendingUnits.has(el) ? 'scroll' : kind]);
                else
                    markPending(el);
                if (!revealed.has(el) || el.dataset.appearRepeat === 'scroll')
                    observer?.observe(el);
            }
        const start = document.timeline?.currentTime ?? null;
        ready.forEach(([el, mode]) => revealElement(el, reduced.matches, start, mode, true));
    }
    function flushPending() {
        revealFrame = 0;
        if (restoring)
            return;
        const ready = [], leaving = [];
        for (const el of activeUnits) {
            if (!eligible(el)) {
                activeUnits.delete(el);
                continue;
            }
            if (reduced.matches)
                continue;
            if (el.dataset.revealMode === 'exit') {
                if (visible(el))
                    ready.push(el);
            }
            else if (!visible(el, true) && !el.contains(document.activeElement))
                leaving.push(el);
        }
        for (const el of pendingUnits) {
            if (!el.isConnected) {
                pendingUnits.delete(el);
                observer?.unobserve(el);
                continue;
            }
            if (reduced.matches ? eligible(el) : visible(el))
                ready.push(el);
        }
        const start = document.timeline?.currentTime ?? null;
        leaving.forEach(el => exitUnit(el, start, true));
        ready.forEach(el => revealElement(el, reduced.matches, start, 'scroll', true));
    }
    function schedulePending() { if (!revealFrame && !restoring && (pendingUnits.size || activeUnits.size))
        revealFrame = requestAnimationFrame(flushPending); }
    function resetUnits(root) { for (const el of [root, ...$$(motionSelector, root)].filter(el => el.matches(motionSelector))) {
        revealed.delete(el);
        pendingUnits.delete(el);
        activeUnits.delete(el);
        observer?.unobserve(el);
        cancelReveal(el);
        el.classList.remove('motion-pending', 'media-pending');
        delete el.dataset.revealMode;
    } }
    function reveals() {
        if (!reduced.matches && typeof IntersectionObserver !== 'undefined')
            observer = new IntersectionObserver(() => schedulePending(), { threshold: [0, .15, .3], rootMargin: '0px' });
        registerReveals('entry');
        document.documentElement.classList.remove('motion-boot');
    }
    function hero() {
        const slides = $$('[data-slide]', main), photos = $$('[data-hero-image]', main);
        if (!slides.length)
            return;
        const region = $('.hero', main), tabs = $$('[data-hero]', main);
        let current = -1, elapsed = 0, previous = 0, raf = 0, start = null, lastProgress = -1;
        const heroScope = scope.signal;
        const interval = 7500;
        function progress() { const value = reduced.matches ? 100 : Math.min(100, Math.floor(elapsed / interval * 1000) / 10); if (value !== lastProgress) {
            lastProgress = value;
            region.style.setProperty('--hero-progress', `${value}%`);
        } }
        function resetPhoto(photo) { resetUnits(photo); delete photo.dataset.leaving; }
        let transitionToken = 0, photoTransition = null, queued = null;
        function finishPhoto(token, target) {
            if (token !== transitionToken || heroScope.aborted)
                return;
            photoTransition = null;
            photos.forEach((p, j) => { p.hidden = j !== target; p.style.removeProperty('z-index'); delete p.dataset.leaving; if (j !== target)
                resetPhoto(p); });
            if (queued !== null) {
                const next = queued;
                queued = null;
                if (next !== current)
                    show(next);
            }
        }
        function leaveHeading(el, token) {
            el.dataset.leaving = String(token);
            const units = $$(motionSelector, el);
            const animations = units.map(unit => { const frames = motionFrames(unit), from = currentFrame(unit, frames[0]); resetUnits(unit); return playReveal(unit, [from, frames[0]], { ...exitTiming, duration: 440 }, null); });
            Promise.allSettled(animations.map(a => a.finished)).then(() => { if (heroScope.aborted || !el.isConnected || el.dataset.leaving !== String(token))
                return; el.hidden = true; delete el.dataset.leaving; resetUnits(el); });
        }
        function show(i) {
            const target = (i + slides.length) % slides.length;
            if (photoTransition) {
                queued = target;
                return;
            }
            if (target === current)
                return;
            const old = current, token = ++transitionToken;
            const crossfade = old !== -1 && !restoring && !reduced.matches && visible(photos[old]) && typeof photos[target].animate === 'function';
            slides.forEach((el, j) => { if (el.dataset.leaving) {
                delete el.dataset.leaving;
                resetUnits(el);
                el.hidden = true;
            } if (j === old && crossfade) {
                leaveHeading(el, token);
                return;
            } if (j !== target)
                resetUnits(el); el.hidden = j !== target; });
            current = target;
            photos.forEach((p, j) => { resetPhoto(p); p.style.removeProperty('z-index'); p.hidden = j !== target && !(crossfade && j === old); p.fetchPriority = j === target ? 'high' : 'low'; });
            delete document.documentElement.dataset.initialHero;
            tabs.forEach((t, j) => t.setAttribute('aria-pressed', String(j === current)));
            put('pamasidi-hero', String(current));
            elapsed = 0;
            progress();
            if (crossfade) {
                // The outgoing photo remains fully opaque until the incoming image covers it.
                // The permanent scrim, controls, and shared CTA never participate in this transition.
                const outgoing = photos[old], incoming = photos[target];
                outgoing.style.zIndex = '1';
                incoming.style.zIndex = '2';
                outgoing.dataset.leaving = String(token);
                const now = document.timeline?.currentTime ?? null;
                revealed.add(incoming);
                incoming.dataset.revealMode = 'slide';
                const animation = playReveal(incoming, [{ opacity: 0, transform: 'none' }, { opacity: 1, transform: 'none' }], { ...revealTiming, delay: 100, duration: 1000 }, now);
                photoTransition = animation;
                animation.finished.then(() => finishPhoto(token, target), () => { if (!heroScope.aborted)
                    finishPhoto(token, target); });
                for (const unit of $$(motionSelector, slides[target])) {
                    if (!eligible(unit) || !visible(unit))
                        continue;
                    revealed.add(unit);
                    pendingUnits.delete(unit);
                    unit.classList.remove('motion-pending', 'media-pending');
                    unit.dataset.revealMode = 'slide';
                    playReveal(unit, motionFrames(unit), { ...revealTiming, delay: 180, duration: 880 }, now);
                }
            }
            if (!restoring)
                registerReveals();
        }
        let inView = true;
        function shouldRun() { return !heroScope.aborted && !reduced.matches && !document.hidden && inView && !nav.classList.contains('open') && !dialog.open && !region.contains(document.activeElement?.matches(':focus-visible') ? document.activeElement : null); }
        function tick(now) { raf = 0; if (heroScope.aborted)
            return; const dt = previous ? Math.min(100, Math.max(0, now - previous)) : 0; previous = now; if (shouldRun()) {
            elapsed += dt;
            if (elapsed >= interval && !photoTransition)
                show(current + 1);
            progress();
        } if (shouldRun())
            raf = requestAnimationFrame(tick);
        else
            previous = 0; }
        function resume() { if (!raf && shouldRun()) {
            previous = 0;
            raf = requestAnimationFrame(tick);
        } }
        function pause() { cancelAnimationFrame(raf); raf = 0; previous = 0; }
        function reconcile() { if (shouldRun())
            resume();
        else
            pause(); progress(); }
        on(document, 'visibilitychange', reconcile);
        on(region, 'focusin', reconcile);
        on(region, 'focusout', () => queueMicrotask(reconcile));
        on(reduced, 'change', reconcile);
        const viewportObserver = typeof IntersectionObserver === 'function' ? new IntersectionObserver(entries => { inView = entries[0].isIntersecting; reconcile(); }, { threshold: .01 }) : null;
        viewportObserver?.observe(region);
        const overlayObserver = new MutationObserver(reconcile);
        overlayObserver.observe(nav, { attributes: true, attributeFilter: ['class'] });
        overlayObserver.observe(dialog, { attributes: true, attributeFilter: ['open'] });
        function schedule() { pause(); elapsed = 0; progress(); resume(); }
        heroScope.addEventListener('abort', () => { pause(); viewportObserver?.disconnect(); overlayObserver.disconnect(); }, { once: true });
        tabs.forEach((b, i) => on(b, 'click', () => { show(i); schedule(); }));
        on(region, 'touchstart', e => { if (e.target.closest('button,a'))
            return; start = [e.touches[0].clientX, e.touches[0].clientY]; });
        on(region, 'touchcancel', () => { start = null; });
        on(region, 'touchend', e => { if (!start)
            return; const t = e.changedTouches[0], dx = t.clientX - start[0], dy = t.clientY - start[1]; start = null; if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.5) {
            show(current + (dx < 0 ? 1 : -1));
            schedule();
        } });
        on(region, 'keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
            e.preventDefault();
            show(current + (e.key === 'ArrowRight' ? 1 : -1));
            schedule();
        } });
        show(Math.max(0, Math.min(slides.length - 1, Number(get('pamasidi-hero')) || 0)));
        schedule();
    }
    /* Filter exits preserve the grid until the fade finishes. A rapid filter change
       cancels the outgoing transition without leaving a hidden matching card. */
    const filterMotion = new WeakMap();
    function filterVisibility(el, hide) {
        const running = filterMotion.get(el);
        if (!hide) {
            if (running) {
                filterMotion.delete(el);
                running.cancel();
                delete el.dataset.leaving;
                resetUnits(el);
            }
            el.inert = false;
            el.hidden = false;
            return;
        }
        if (el.hidden || running)
            return;
        if (restoring || reduced.matches || !visible(el) || !el.animate) {
            resetUnits(el);
            el.hidden = true;
            el.inert = true;
            return;
        }
        resetUnits(el);
        el.dataset.leaving = 'filter';
        el.inert = true;
        const a = el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(10px) scale(.985)' }], { duration: 400, easing: 'cubic-bezier(.42,0,.58,1)', fill: 'forwards' });
        filterMotion.set(el, a);
        a.onfinish = () => { if (filterMotion.get(el) !== a)
            return; filterMotion.delete(el); el.hidden = true; delete el.dataset.leaving; a.cancel(); if (!restoring)
            registerReveals(); };
    }
    function bindDetails() { $$('[data-detail]', main).forEach(b => on(b, 'click', () => { const c = b.closest('[data-package]'); const t = [...main.querySelectorAll('template[data-detail-for]')].find(x => x.dataset.detailFor === c.dataset.package); if (!t) return; body.replaceChildren(t.content.cloneNode(true)); initBodyStagger(); enhanceDetail(); showDialog(); })); /* A click on a package card outside its buttons opens its detail. The card is found by where the pointer was let go too,
           so a press that ends in the gap between cards still counts. */
        const cardAt = (x, y) => $$('.package-card', main).find(c => { const r = c.getBoundingClientRect(); return r.width && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; });
        let pressedCard = null;
        on(main, 'pointerdown', e => { pressedCard = e.target.closest?.('.package-card') || cardAt(e.clientX, e.clientY) || null; });
        on(main, 'click', e => { const pressed = pressedCard; pressedCard = null; if (e.target.closest('button, a'))
            return; const card = e.target.closest('.package-card') || cardAt(e.clientX, e.clientY) || pressed;
            card?.querySelector('[data-detail]')?.click(); }); }
    function packages() { const cards = $$('[data-package]', main); if (!cards.length)
        return; if (!$('#package-search')) { bindDetails(); return; } const params = new URLSearchParams(location.search), filters = $$('[data-filter]', main), search = $('#package-search'); let filter = params.get('category') || (location.protocol === 'file:' ? get('pamasidi-filter:' + location.pathname) : null) || 'Semua'; if (!filters.some(b => b.dataset.filter === filter))
        filter = 'Semua'; search.value = params.get('search') ?? (location.protocol === 'file:' ? (get('pamasidi-search:' + location.pathname) || '') : ''); function apply(update = true) { let n = 0; cards.forEach(c => { const matches = (filter === 'Semua' || c.dataset.group === filter) && c.dataset.package.toLowerCase().includes(search.value.trim().toLowerCase()); filterVisibility(c, !matches); if (matches)
        n++; }); filters.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === filter))); $('#result-count').textContent = `${n} paket ditemukan`; const empty = $('#empty'); filterVisibility(empty, n !== 0); if (!restoring)
        registerReveals(); if (update) {
        save();
        const u = new URL(location.href);
        filter === 'Semua' ? u.searchParams.delete('category') : u.searchParams.set('category', filter);
        search.value ? u.searchParams.set('search', search.value) : u.searchParams.delete('search');
        if (updateHistory('replaceState', u.href))
            activeURL = location.href;
        else if (location.protocol === 'file:') {
            put('pamasidi-filter:' + location.pathname, filter);
            put('pamasidi-search:' + location.pathname, search.value);
        }
        save();
    } } filters.forEach(b => on(b, 'click', () => { filter = b.dataset.filter; apply(); })); on(search, 'input', () => apply()); bindDetails(); apply(false); }
    function renderGallery(i) {
        if (!galleryItems.length)
            return;
        galleryIndex = (i + galleryItems.length) % galleryItems.length;
        const item = galleryItems[galleryIndex], source = item.querySelector('img'), title = item.querySelector(':scope > span').textContent.replace(' ↗', '').trim();
        const counterText = `${galleryIndex + 1} / ${galleryItems.length}`;
        const stage = $('.gallery-stage', body), heading = $('.modal-title', body), counter = $('.modal-counter', body);
        if (dialog.open && stage && heading && counter) {
            heading.textContent = title;
            counter.textContent = counterText;
            const img = $('img', stage), next = source.getAttribute('src');
            img.alt = source.alt;
            if (reduced.matches || !img.animate) {
                img.src = next;
                return;
            }
            const out = img.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.985)' }], { duration: 140, easing: 'ease-in', fill: 'forwards' });
            out.onfinish = () => {
                img.src = next;
                out.cancel();
                img.animate([{ opacity: 0, transform: 'scale(1.012)' }, { opacity: 1, transform: 'none' }], { duration: 360, easing: 'cubic-bezier(.22,.8,.24,1)' });
            };
            return;
        }
        const img = source.cloneNode();
        img.removeAttribute('loading');
        const head = node('header', '', 'modal-head');
        head.append(node('p', 'Galeri konsep', 'modal-kicker'), node('h2', title, 'modal-title'), node('p', counterText, 'modal-counter'));
        const figure = node('figure', '', 'gallery-stage');
        figure.append(img, node('p', 'Foto demo AI, bukan dokumentasi Panggih.', 'pkg-note'));
        const foot = node('footer', '', 'modal-foot'), navRow = node('div', '', 'gallery-nav');
        const prev = node('button', '← Sebelumnya', 'outline'), next = node('button', 'Selanjutnya →', 'outline');
        prev.type = next.type = 'button';
        prev.id = 'gallery-prev';
        next.id = 'gallery-next';
        prev.onclick = () => renderGallery(galleryIndex - 1);
        next.onclick = () => renderGallery(galleryIndex + 1);
        navRow.append(prev, next);
        foot.append(navRow);
        body.replaceChildren(head, figure, foot);
        initBodyStagger();
        showDialog();
    }
    function gallery() { const items = $$('[data-gallery]', main); if (!items.length)
        return; const filters = $$('[data-gallery-filter]', main); function filter(category) { items.forEach(i => { const hide = category !== 'Semua' && i.dataset.category !== category; filterVisibility(i, hide); }); filters.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.galleryFilter === category))); galleryItems = items.filter(i => category === 'Semua' || i.dataset.category === category); put('pamasidi-gallery-filter', category); if (!restoring)
        registerReveals(); } filters.forEach(b => on(b, 'click', () => filter(b.dataset.galleryFilter))); items.forEach(i => on(i, 'click', () => { const index = galleryItems.indexOf(i); if (index >= 0)
        renderGallery(index); })); const remembered = get('pamasidi-gallery-filter'); filter(filters.some(b => b.dataset.galleryFilter === remembered) ? remembered : 'Semua'); }
    function testimonials() {
        const section = $('.testimonials', main);
        if (!section)
            return;
        const viewport = $('.testimonial-viewport', section), track = $('.testimonial-track', section), group = $('.testimonial-group', track);
        section.dataset.loop = '';
        const syncRibbon = () => {
            if (reduced.matches)
                return;
            const width = group.getBoundingClientRect().width;
            if (!width)
                return;
            // One complete repeated group defines the exact seam, independent of copy count.
            const count = Math.max(2, Math.ceil(viewport.clientWidth / width) + 2);
            while (track.children.length < count) {
                const clone = group.cloneNode(true);
                clone.setAttribute('aria-hidden', 'true');
                track.append(clone);
            }
            while (track.children.length > count)
                track.lastElementChild.remove();
            const animation = track.getAnimations().find(a => a.animationName === 'testimonial-drift');
            const oldDuration = animation?.effect.getTiming().duration, oldTime = animation?.currentTime;
            const duration = width / 38 * 1000;
            track.style.setProperty('--ribbon-distance', width + 'px');
            track.style.setProperty('--ribbon-duration', duration + 'ms');
            if (animation && typeof oldTime === 'number' && typeof oldDuration === 'number' && oldDuration > 0 && Math.abs(oldDuration - duration) > .1)
                animation.currentTime = ((oldTime % oldDuration) / oldDuration) * duration;
        };
        syncRibbon();
        const enterCards = () => {
            if (reduced.matches || !viewport.animate)
                return;
            for (const [i, card] of Array.from(track.querySelectorAll('.testimonial-card')).entries()) {
                card.animate([{ opacity: 0, transform: 'translateY(18px) scale(.985)' }, { opacity: 1, transform: 'none' }], { duration: 1000, delay: 240 + (i % group.children.length) * 90, easing: 'cubic-bezier(.25,.68,.25,1)', fill: 'backwards' });
            }
        };
        if (typeof IntersectionObserver !== 'undefined') {
            const entryObserver = new IntersectionObserver(entries => { if (entries.some(e => e.isIntersecting)) {
                entryObserver.disconnect();
                enterCards();
            } }, { threshold: .12 });
            entryObserver.observe(viewport);
            scope.signal.addEventListener('abort', () => entryObserver.disconnect(), { once: true });
        }
        else
            enterCards();
        const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncRibbon) : null;
        if (observer) {
            observer.observe(viewport);
            observer.observe(group);
            scope.signal.addEventListener('abort', () => observer.disconnect(), { once: true });
        }
        else
            on(window, 'resize', syncRibbon);
        if (reduced.addEventListener)
            on(reduced, 'change', syncRibbon);
    }
    function faq() {
        for (const list of $$('.faq-list', main)) {
            const items = $$('details', list);
            const desired = new WeakMap();
            function setOpen(detail, open) {
                const answer = $('.faq-answer', detail);
                desired.set(detail, open);
                detail.toggleAttribute('data-open', open);
                const wasOpen = detail.open;
                const height = wasOpen ? answer.getBoundingClientRect().height : 0;
                const opacity = wasOpen ? getComputedStyle(answer).opacity : 0;
                answer?.getAnimations?.().forEach(a => a.cancel());
                if (reduced.matches || !answer?.animate) {
                    detail.open = open;
                    return;
                }
                if (open)
                    detail.open = true;
                if (!detail.open)
                    return;
                const full = answer.getBoundingClientRect().height;
                const a = answer.animate([{ height: height + 'px', opacity }, { height: (open ? full : 0) + 'px', opacity: open ? 1 : 0 }], { duration: open ? 400 : 360, easing: 'cubic-bezier(.25,.68,.25,1)', fill: 'both' });
                a.onfinish = () => { if (desired.get(detail) === open) {
                    detail.open = open;
                    a.cancel();
                } };
            }
            for (const detail of items)
                on($('summary', detail), 'click', event => {
                    event.preventDefault();
                    const open = !(desired.get(detail) ?? detail.open);
                    if (open)
                        for (const other of items)
                            if (other !== detail && (desired.get(other) ?? other.open))
                                setOpen(other, false);
                    setOpen(detail, open);
                });
        }
    }
    /* Suppress page-wide context menus; preserve native form editing and mouse selection. */
    const touchSelection = matchMedia('(pointer: coarse)');
    function isNativeEditor(target) {
        return !!target.closest?.('input,textarea,select,[contenteditable]:not([contenteditable="false"])');
    }
    function suppressSurfaceMenu(event) {
        if (isNativeEditor(event.target) || !event.cancelable)
            return;
        if (event.type === 'selectstart') {
            if (touchSelection.matches || event.target.closest?.('a[href],button,summary,[role="button"],img,svg'))
                event.preventDefault();
            return;
        }
        event.preventDefault();
    }
    for (const eventName of ['contextmenu', 'dragstart', 'selectstart'])
        document.addEventListener(eventName, suppressSurfaceMenu, { capture: true, passive: false });
    /* Verification before anything is removed or reset: a confirm modal first, then the same button runs. */
    const CONFIRM_TARGETS = '[data-cart-clear], [data-cart-remove], [data-cart-pkg-reset], [data-sel-remove], [data-reset-order]';
    const confirmDialog = document.createElement('dialog');
    confirmDialog.className = 'confirm-dialog';
    confirmDialog.setAttribute('aria-labelledby', 'confirm-title');
    confirmDialog.innerHTML = '<div class="confirm-inner"><h3 id="confirm-title"></h3><div class="confirm-actions"><button class="outline" type="button" data-confirm-no>Batal</button><button class="button" type="button" data-confirm-yes></button></div></div>';
    document.body.append(confirmDialog);
    const confirmTitle = confirmDialog.querySelector('#confirm-title');
    const confirmYes = confirmDialog.querySelector('[data-confirm-yes]');
    let pendingButton = null, confirmedButton = null;
    function confirmText(button) {
        if (button.matches('[data-cart-clear]'))
            return ['Kosongkan semua pilihan di keranjang?', 'Ya, kosongkan'];
        if (button.matches('[data-cart-pkg-reset]'))
            return [`Reset semua pilihan untuk paket ${button.dataset.cartPkgReset}?`, 'Ya, reset'];
        if (button.matches('[data-reset-order]'))
            return [`Reset semua pilihan untuk paket ${document.querySelector('#dialog .modal-title')?.textContent.trim() || 'ini'}?`, 'Ya, reset'];
        if (button.matches('[data-sel-remove]')) {
            const category = button.closest('[data-sel-key]')?.dataset.selKey?.split('|')[1];
            return [category ? `Hapus pilihan ${category} ini?` : 'Hapus pilihan ini?', 'Ya, hapus'];
        }
        return ['Hapus pilihan ini dari keranjang?', 'Ya, hapus'];
    }
    document.addEventListener('click', event => {
        const button = event.target.closest?.(CONFIRM_TARGETS);
        if (!button)
            return;
        if (button === confirmedButton) {
            confirmedButton = null;
            return;
        }
        event.preventDefault();
        event.stopImmediatePropagation();
        const [text, yes] = confirmText(button);
        confirmTitle.textContent = text;
        confirmYes.textContent = yes;
        pendingButton = button;
        openSheet(confirmDialog);
    }, true);
    confirmYes.addEventListener('click', () => {
        const button = pendingButton;
        pendingButton = null;
        closeSheet(confirmDialog);
        if (button?.isConnected && !button.disabled) {
            confirmedButton = button;
            button.click();
        }
    });
    function cancelConfirm() {
        pendingButton = null;
        closeSheet(confirmDialog);
    }
    confirmDialog.querySelector('[data-confirm-no]').addEventListener('click', cancelConfirm);
    confirmDialog.addEventListener('click', event => { if (event.target === confirmDialog) cancelConfirm(); });
    confirmDialog.addEventListener('cancel', event => { event.preventDefault(); cancelConfirm(); });
    function init() { scope = new AbortController(); observer = null; for (const feature of [hero, packages, gallery, faq, testimonials, cart]) {
        try {
            feature();
        }
        catch (error) {
            console.error('Panggih ' + feature.name, error);
        }
    } }
    let swipeStart = null;
    dialog.addEventListener('touchcancel', () => { swipeStart = null; });
    dialog.addEventListener('touchstart', e => { if (e.target.closest('.gallery-stage'))
        swipeStart = [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
    dialog.addEventListener('touchend', e => { if (!swipeStart)
        return; const t = e.changedTouches[0], dx = t.clientX - swipeStart[0], dy = t.clientY - swipeStart[1]; swipeStart = null; if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.5 && $('#gallery-prev', body))
        renderGallery(galleryIndex + (dx < 0 ? 1 : -1)); }, { passive: true });
    document.addEventListener('focusin', e => { const el = e.target.closest?.(motionSelector); if (el) {
        el.getAnimations?.({ subtree: el.dataset.appear === 'media' }).filter(a => a.id === 'pamasidi-reveal').forEach(a => a.cancel());
        if (!revealed.has(el) || el.dataset.revealMode === 'exit')
            revealElement(el, true);
    } });
    if (reduced.addEventListener)
        reduced.addEventListener('change', () => { if (reduced.matches) {
            for (const root of [...roots(), dialog]) {
                root.getAnimations?.({ subtree: true }).filter(a => a.id === 'pamasidi-reveal').forEach(a => a.cancel());
                $$('[data-reveal-mode=exit],.motion-pending,.media-pending', root).forEach(el => { el.classList.remove('motion-pending', 'media-pending'); revealElement(el, true); });
            }
        }
        else {
            registerReveals();
        } });
    window.addEventListener('resize', () => { topButton(); registerReveals(); }, { passive: true });
    header.addEventListener('focusin', () => document.documentElement.classList.remove('shell-enter'), { once: true });
    header.addEventListener('animationend', e => { if (e.target === header && e.animationName === 'shell-appear')
        document.documentElement.classList.remove('shell-enter'); });
    updateNav();
    const saved = get(key(location.href)), y = Number(saved || 0);
    init();
    restore(y, saved === null ? location.hash : '', reveals);
})();
