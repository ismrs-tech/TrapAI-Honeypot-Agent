// Main Web Command Center Logic — 100% Offline, Syncs with Mobile App
(function () {
  const E = window.HoneypotEngine;
  let state = E.loadState();
  let autoTimer = null;
  let activeQACat = 'All';

  const els = {
    viewBtns: document.querySelectorAll('.switch-btn'),
    subtabs: document.querySelectorAll('.subtab'),
    layoutWrapper: document.getElementById('layoutWrapper'),
    webMainCol: document.getElementById('webMainCol'),
    phoneCol: document.getElementById('phoneCol'),
    mobileFrame: document.getElementById('mobileFrame'),
    scenarioList: document.getElementById('scenarioList'),
    personaGrid: document.getElementById('personaGrid'),
    chatTitle: document.getElementById('chatTitle'),
    chatSubtitle: document.getElementById('chatSubtitle'),
    chatBadge: document.getElementById('chatBadge'),
    chatStream: document.getElementById('chatStream'),
    quickPrompts: document.getElementById('quickPrompts'),
    chatForm: document.getElementById('chatForm'),
    scammerInput: document.getElementById('scammerInput'),
    btnAutoPlay: document.getElementById('btnAutoPlay'),
    btnNextTurn: document.getElementById('btnNextTurn'),
    btnSaveCase: document.getElementById('btnSaveCase'),
    btnResetChat: document.getElementById('btnResetChat'),
    intelType: document.getElementById('intelType'),
    intelScore: document.getElementById('intelScore'),
    intelBar: document.getElementById('intelBar'),
    iocContainer: document.getElementById('iocContainer'),
    kpiIOCs: document.getElementById('kpiIOCs'),
    kpiRisk: document.getElementById('kpiRisk'),
    kpiRiskLabel: document.getElementById('kpiRiskLabel'),
    kpiTime: document.getElementById('kpiTime'),
    kpiTurns: document.getElementById('kpiTurns'),
    btnCopyIOCs: document.getElementById('btnCopyIOCs'),
    btnViewJSON: document.getElementById('btnViewJSON'),
    btnExportReport: document.getElementById('btnExportReport'),
    qaFilters: document.getElementById('qaFilters'),
    qaGrid: document.getElementById('qaGrid'),
    btnExpandAllQA: document.getElementById('btnExpandAllQA'),
    btnCollapseAllQA: document.getElementById('btnCollapseAllQA'),
    archiveSearch: document.getElementById('archiveSearch'),
    archiveBody: document.getElementById('archiveBody'),
    reportModal: document.getElementById('reportModal'),
    reportPre: document.getElementById('reportPre'),
    btnCloseModal: document.getElementById('btnCloseModal'),
    btnCopyReport: document.getElementById('btnCopyReport'),
    btnDownloadReport: document.getElementById('btnDownloadReport')
  };

  function getScenario() {
    return E.SCENARIOS.find(s => s.id === state.activeScenarioId) || E.SCENARIOS[0];
  }

  function getPersona() {
    return E.PERSONAS.find(p => p.id === state.activePersonaId) || E.PERSONAS[0];
  }

  function nowTime() {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  // Highlight extracted IOCs directly inside chat bubbles
  function highlightText(raw) {
    let html = escapeHtml(raw);
    html = html.replace(/(https?:\/\/[^\s,)]+)/gi, '<span class="ioc-highlight">$1</span>');
    html = html.replace(/\b([a-zA-Z0-9._-]{3,}@(?:ybl|oksbi|okaxis|okicici|okhdfcbank|axl|ibl|paytm|upi|apl|fbl|kotak|barodampay|sbi))\b/gi, '<span class="ioc-highlight">$1</span>');
    html = html.replace(/(\+91[\s-]?\d{5}[\s-]?\d{5}|\+1[\s-]?\d{3}[\s-]?\d{3}[\s-]?\d{4})/g, '<span class="ioc-highlight">$1</span>');
    html = html.replace(/\b([A-Z]{4}0[A-Z0-9]{6})\b/g, '<span class="ioc-highlight">$1</span>');
    html = html.replace(/\b(T[A-Za-z1-9]{33}|bc1[a-z0-9]{25,42}|0x[a-fA-F0-9]{40})\b/gi, '<span class="ioc-highlight">$1</span>');
    html = html.replace(/\b(\d{12,16})\b/g, '<span class="ioc-highlight">$1</span>');
    return html;
  }

  function persistAndNotify() {
    E.saveState(state, true);
    try {
      if (els.mobileFrame && els.mobileFrame.contentWindow) {
        els.mobileFrame.contentWindow.postMessage({ type: 'HONEYPOT_SYNC', state }, '*');
      }
    } catch (e) {}
  }

  function stopAutoPlay() {
    if (autoTimer) {
      clearInterval(autoTimer);
      autoTimer = null;
      els.btnAutoPlay.textContent = '▶ Auto-Play Demo';
    }
  }

  function renderScenarios() {
    els.scenarioList.innerHTML = E.SCENARIOS.map(s => `
      <button class="scenario-item ${s.id === state.activeScenarioId ? 'active' : ''}" data-sid="${s.id}">
        <div class="scenario-top">
          <span class="scenario-name">${escapeHtml(s.title)}</span>
          <span class="badge badge-${s.badge}">${s.badge}</span>
        </div>
        <div class="scenario-meta">${escapeHtml(s.channel)} • ${escapeHtml(s.category)}</div>
      </button>
    `).join('');

    els.scenarioList.querySelectorAll('.scenario-item').forEach(btn => {
      btn.addEventListener('click', () => {
        stopAutoPlay();
        const sid = btn.dataset.sid;
        const sc = E.SCENARIOS.find(x => x.id === sid);
        if (!sc) return;
        state.activeScenarioId = sid;
        state.messages = sc.script.slice(0, 2).map((m, i) => ({
          role: m.role, text: m.text, ts: nowTime()
        }));
        state.scriptCursor = 2;
        state.timeWastedSec = 110;
        persistAndNotify();
        renderAll();
      });
    });
  }

  function renderPersonas() {
    els.personaGrid.innerHTML = E.PERSONAS.map(p => `
      <button class="persona-chip ${p.id === state.activePersonaId ? 'active' : ''}" data-pid="${p.id}" title="${escapeHtml(p.desc)}">
        <span class="p-name">${escapeHtml(p.name.split(' ')[0])}</span>
        <span class="p-tag">${escapeHtml(p.tag)}</span>
      </button>
    `).join('');

    els.personaGrid.querySelectorAll('.persona-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        state.activePersonaId = btn.dataset.pid;
        persistAndNotify();
        renderPersonas();
        renderChat();
      });
    });
  }

  function renderQuickPrompts() {
    els.quickPrompts.innerHTML = E.QUICK_SCAM_PROMPTS.map(p =>
      `<button type="button" class="qp-chip" data-prompt="${escapeHtml(p)}">⚡ ${escapeHtml(p)}</button>`
    ).join('');
    els.quickPrompts.querySelectorAll('.qp-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        sendCustomScammerMessage(btn.dataset.prompt);
      });
    });
  }

  function renderChat() {
    const sc = getScenario();
    const persona = getPersona();
    els.chatTitle.textContent = sc.title;
    els.chatSubtitle.textContent = sc.summary;
    els.chatBadge.textContent = sc.badge;
    els.chatBadge.className = 'badge badge-' + sc.badge;

    if (!state.messages.length) {
      els.chatStream.innerHTML = `<div style="text-align:center;color:var(--text-dim);padding:40px 10px;font-size:13px;">Click <b>Next Turn</b>, <b>Auto-Play Demo</b>, or type a scammer message below.</div>`;
      return;
    }

    els.chatStream.innerHTML = state.messages.map(m => {
      const label = m.role === 'scammer' ? '🎭 Scammer (Suspect)' : `🤖 AI Honeypot • ${escapeHtml(persona.name.split(' ')[0])}`;
      return `
        <div class="msg ${m.role}">
          <div class="msg-meta"><span>${label}</span><span>${escapeHtml(m.ts || '')}</span></div>
          <div class="msg-bubble">${m.role === 'scammer' ? highlightText(m.text) : escapeHtml(m.text)}</div>
        </div>
      `;
    }).join('');
    els.chatStream.scrollTop = els.chatStream.scrollHeight;
  }

  function renderIntel() {
    const iocs = E.extractIOCs(state.messages);
    const total = E.countIOCs(iocs);
    const risk = E.classifyAndScore(state.messages, iocs);

    els.intelType.textContent = risk.type;
    els.intelScore.textContent = risk.score;
    els.intelScore.style.color = risk.score >= 85 ? '#f43f5e' : risk.score >= 60 ? '#f59e0b' : '#38bdf8';
    els.intelBar.style.width = risk.score + '%';

    els.kpiIOCs.textContent = total;
    els.kpiRisk.textContent = risk.score + '/100';
    els.kpiRiskLabel.textContent = `${risk.level} • ${risk.type}`;
    els.kpiTime.textContent = E.formatDuration(state.timeWastedSec || 0);
    els.kpiTurns.textContent = `${state.messages.length} conversation turns captured`;

    const groups = [
      { key: 'upis', label: 'UPI Payment IDs', cls: 'warn' },
      { key: 'accounts', label: 'Bank Account Numbers', cls: 'warn' },
      { key: 'ifscs', label: 'IFSC Codes', cls: 'amber' },
      { key: 'phones', label: 'Phone Numbers', cls: 'amber' },
      { key: 'urls', label: 'Phishing / Malware URLs', cls: 'warn' },
      { key: 'wallets', label: 'Crypto Wallets', cls: 'amber' },
      { key: 'emails', label: 'Scammer Emails', cls: '' },
      { key: 'handles', label: 'Social / Telegram Handles', cls: '' },
      { key: 'aliases', label: 'Claimed Names / Badge IDs', cls: 'green' },
      { key: 'amounts', label: 'Demanded Amounts', cls: 'amber' },
      { key: 'apps', label: 'Risky Apps Mentioned', cls: 'warn' }
    ];

    els.iocContainer.innerHTML = groups.map(g => {
      const list = iocs[g.key] || [];
      return `
        <div class="ioc-group">
          <div class="ioc-label"><span>${g.label}</span><span>${list.length}</span></div>
          <div class="ioc-tags">
            ${list.length ? list.map(v => `<span class="ioc-tag ${g.cls}">${escapeHtml(v)}</span>`).join('') : '<span class="ioc-empty">Not revealed yet</span>'}
          </div>
        </div>
      `;
    }).join('');
  }

  function stepNextTurn() {
    const sc = getScenario();
    if (state.scriptCursor < sc.script.length) {
      const turn = sc.script[state.scriptCursor];
      state.messages.push({ role: turn.role, text: turn.text, ts: nowTime() });
      state.scriptCursor++;
      state.timeWastedSec = (state.timeWastedSec || 0) + (turn.role === 'scammer' ? 68 : 42);
      persistAndNotify();
      renderChat();
      renderIntel();
      return true;
    }
    return false;
  }

  function sendCustomScammerMessage(text) {
    const clean = (text || '').trim();
    if (!clean) return;
    stopAutoPlay();
    state.messages.push({ role: 'scammer', text: clean, ts: nowTime() });
    const reply = E.generateBaitReply(clean, state.messages, state.activePersonaId);
    state.timeWastedSec = (state.timeWastedSec || 0) + 55;
    persistAndNotify();
    renderChat();
    renderIntel();
    els.scammerInput.value = '';

    // Slight realistic typing delay for AI honeypot response
    setTimeout(() => {
      state.messages.push({ role: 'ai', text: reply, ts: nowTime() });
      state.timeWastedSec = (state.timeWastedSec || 0) + 35;
      persistAndNotify();
      renderChat();
      renderIntel();
    }, 380);
  }

  function renderQA() {
    const cats = ['All', ...Array.from(new Set(E.DEMO_QA.map(q => q.cat)))];
    els.qaFilters.innerHTML = cats.map(c =>
      `<button class="btn btn-sm ${c === activeQACat ? 'btn-primary' : ''}" data-cat="${c}">${c}</button>`
    ).join('');
    els.qaFilters.querySelectorAll('button').forEach(b => {
      b.addEventListener('click', () => {
        activeQACat = b.dataset.cat;
        renderQA();
      });
    });

    const items = activeQACat === 'All' ? E.DEMO_QA : E.DEMO_QA.filter(q => q.cat === activeQACat);
    els.qaGrid.innerHTML = items.map((item, idx) => `
      <details class="qa-card" ${idx < 3 ? 'open' : ''}>
        <summary>
          <span class="qa-cat">${escapeHtml(item.cat)}</span>
          <span>Q: ${escapeHtml(item.q)}</span>
        </summary>
        <div class="qa-answer">${escapeHtml(item.a)}</div>
      </details>
    `).join('');
  }

  function renderArchive() {
    const q = (els.archiveSearch.value || '').toLowerCase();
    const rows = (state.cases || []).filter(c => {
      if (!q) return true;
      return JSON.stringify(c).toLowerCase().includes(q);
    });

    els.archiveBody.innerHTML = rows.map(c => {
      const chips = [
        ...(c.iocs.upis || []),
        ...(c.iocs.phones || []),
        ...(c.iocs.accounts || []),
        ...(c.iocs.urls || []),
        ...(c.iocs.wallets || [])
      ].slice(0, 3).map(v => `<span class="ioc-tag" style="font-size:10px;padding:2px 6px;">${escapeHtml(v)}</span>`).join(' ');
      const extra = Math.max(0, E.countIOCs(c.iocs) - 3);
      return `
        <tr>
          <td><strong>${escapeHtml(c.id)}</strong></td>
          <td>${escapeHtml(c.scamType)}</td>
          <td>${escapeHtml(c.persona)}</td>
          <td><span class="badge badge-${c.risk >= 90 ? 'CRITICAL' : c.risk >= 70 ? 'HIGH' : 'MEDIUM'}">${c.risk}/100</span></td>
          <td>${escapeHtml(c.channel)}</td>
          <td>${chips} ${extra ? `<span style="color:var(--text-muted);font-size:11px;">+${extra} more</span>` : ''}</td>
          <td>${escapeHtml(c.timeWasted)}</td>
          <td><span class="offline-pill" style="font-size:10px;">${escapeHtml(c.status)}</span></td>
          <td><button class="btn btn-sm" data-case-id="${escapeHtml(c.id)}">JSON</button></td>
        </tr>
      `;
    }).join('');

    els.archiveBody.querySelectorAll('button[data-case-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        const found = (state.cases || []).find(x => x.id === btn.dataset.caseId);
        if (found) openReportModal(found);
      });
    });
  }

  function buildCurrentReport() {
    const iocs = E.extractIOCs(state.messages);
    const risk = E.classifyAndScore(state.messages, iocs);
    const sc = getScenario();
    const persona = getPersona();
    return {
      reportId: 'CASE-' + new Date().getFullYear() + '-' + Math.floor(1000 + Math.random() * 8999),
      generatedAt: new Date().toISOString(),
      mode: 'OFFLINE_HONEYPOT_DEMO',
      classification: risk.type,
      riskScore: risk.score,
      severity: risk.level,
      channel: sc.channel,
      aiPersonaUsed: persona.name + ' (' + persona.tag + ')',
      scammerTimeWasted: E.formatDuration(state.timeWastedSec || 0),
      totalTurns: state.messages.length,
      extractedIOCs: iocs,
      recommendedAction: 'Submit to National Cyber Crime Reporting Portal (1930) & block mule UPI/bank accounts.',
      transcript: state.messages
    };
  }

  function openReportModal(obj) {
    els.reportPre.textContent = JSON.stringify(obj, null, 2);
    els.reportModal.classList.add('open');
  }

  function setView(view) {
    els.viewBtns.forEach(b => b.classList.toggle('active', b.dataset.view === view));
    if (view === 'web') {
      els.layoutWrapper.className = '';
      els.webMainCol.classList.remove('hidden');
      els.phoneCol.classList.add('hidden');
    } else if (view === 'dual') {
      els.layoutWrapper.className = 'dual-grid';
      els.webMainCol.classList.remove('hidden');
      els.phoneCol.classList.remove('hidden');
    } else {
      els.layoutWrapper.className = '';
      els.webMainCol.classList.add('hidden');
      els.phoneCol.classList.remove('hidden');
    }
  }

  function renderAll() {
    renderScenarios();
    renderPersonas();
    renderChat();
    renderIntel();
    renderArchive();
  }

  // Event bindings
  els.viewBtns.forEach(btn => btn.addEventListener('click', () => setView(btn.dataset.view)));

  els.subtabs.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.subtab;
      els.subtabs.forEach(b => b.classList.toggle('active', b === btn));
      ['live', 'qa', 'archive'].forEach(t => {
        document.getElementById('tab-' + t).classList.toggle('hidden', t !== target);
      });
    });
  });

  els.btnNextTurn.addEventListener('click', () => {
    if (!stepNextTurn()) {
      els.btnNextTurn.textContent = '✓ Script Done';
      setTimeout(() => { els.btnNextTurn.textContent = '⏭ Next Turn'; }, 1200);
    }
  });

  els.btnAutoPlay.addEventListener('click', () => {
    if (autoTimer) { stopAutoPlay(); return; }
    const sc = getScenario();
    if (state.scriptCursor >= sc.script.length) {
      state.messages = [];
      state.scriptCursor = 0;
      state.timeWastedSec = 0;
      renderChat();
      renderIntel();
    }
    els.btnAutoPlay.textContent = '⏸ Pause Demo';
    stepNextTurn();
    autoTimer = setInterval(() => {
      if (!stepNextTurn()) stopAutoPlay();
    }, 1250);
  });

  els.btnResetChat.addEventListener('click', () => {
    stopAutoPlay();
    const sc = getScenario();
    state.messages = sc.script.slice(0, 1).map(m => ({ role: m.role, text: m.text, ts: nowTime() }));
    state.scriptCursor = 1;
    state.timeWastedSec = 45;
    persistAndNotify();
    renderChat();
    renderIntel();
  });

  els.btnSaveCase.addEventListener('click', () => {
    const r = buildCurrentReport();
    state.cases.unshift({
      id: r.reportId,
      scamType: r.classification,
      persona: getPersona().name,
      risk: r.riskScore,
      channel: r.channel,
      status: 'Saved Live',
      timeWasted: r.scammerTimeWasted,
      turns: r.totalTurns,
      iocs: r.extractedIOCs
    });
    persistAndNotify();
    renderArchive();
    const orig = els.btnSaveCase.textContent;
    els.btnSaveCase.textContent = '✓ Saved!';
    setTimeout(() => { els.btnSaveCase.textContent = orig; }, 1400);
  });

  els.chatForm.addEventListener('submit', e => {
    e.preventDefault();
    sendCustomScammerMessage(els.scammerInput.value);
  });

  els.btnCopyIOCs.addEventListener('click', () => {
    const iocs = E.extractIOCs(state.messages);
    navigator.clipboard?.writeText(JSON.stringify(iocs, null, 2));
    const orig = els.btnCopyIOCs.textContent;
    els.btnCopyIOCs.textContent = '✓ Copied!';
    setTimeout(() => { els.btnCopyIOCs.textContent = orig; }, 1200);
  });

  els.btnViewJSON.addEventListener('click', () => openReportModal(buildCurrentReport()));
  els.btnExportReport.addEventListener('click', () => openReportModal(buildCurrentReport()));
  els.btnCloseModal.addEventListener('click', () => els.reportModal.classList.remove('open'));
  els.reportModal.addEventListener('click', e => {
    if (e.target === els.reportModal) els.reportModal.classList.remove('open');
  });

  els.btnCopyReport.addEventListener('click', () => {
    navigator.clipboard?.writeText(els.reportPre.textContent);
    els.btnCopyReport.textContent = '✓ Copied!';
    setTimeout(() => { els.btnCopyReport.textContent = '📋 Copy JSON'; }, 1200);
  });

  els.btnDownloadReport.addEventListener('click', () => {
    const blob = new Blob([els.reportPre.textContent], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'trap-ai-evidence-report.json';
    a.click();
    URL.revokeObjectURL(a.href);
  });

  els.btnExpandAllQA.addEventListener('click', () => els.qaGrid.querySelectorAll('details').forEach(d => d.open = true));
  els.btnCollapseAllQA.addEventListener('click', () => els.qaGrid.querySelectorAll('details').forEach(d => d.open = false));
  els.archiveSearch.addEventListener('input', renderArchive);

  // Sync from Mobile iframe or other browser tabs
  E.onSync(incoming => {
    state = incoming;
    renderAll();
  });
  window.addEventListener('message', ev => {
    if (ev.data && ev.data.type === 'HONEYPOT_SYNC' && ev.data.state) {
      state = ev.data.state;
      renderAll();
    }
  });

  // Init
  renderQuickPrompts();
  renderQA();
  renderAll();
})();
