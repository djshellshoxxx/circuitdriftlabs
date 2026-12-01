(function runCirculaDemo() {
  'use strict';

  const model = window.CirculaDemoModel;
  const STORAGE_KEY = 'circula-offline-demo-v1';
  const memberOrder = ['maya', 'leo', 'nia'];
  const names = {
    overview: 'Overview',
    trades: 'Trades',
    ledger: 'Ledger',
    guide: 'How it works',
  };
  const $ = (selector) => document.querySelector(selector);
  const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char]);

  function loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return model.createInitialState();
      const parsed = JSON.parse(saved);
      if (!parsed.members || !Array.isArray(parsed.trades) || !Array.isArray(parsed.entries) ||
          !Array.isArray(parsed.activity) || !Number.isInteger(parsed.nextTradeNumber)) {
        return model.createInitialState();
      }
      return parsed;
    } catch (_) {
      return model.createInitialState();
    }
  }

  function loadActor() {
    try {
      const savedActor = sessionStorage.getItem('circula-demo-actor');
      return memberOrder.includes(savedActor) ? savedActor : 'maya';
    } catch (_) {
      return 'maya';
    }
  }

  let state = loadState();
  let actorId = loadActor();
  let toastTimer;

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // The demo remains usable for this page session when browser storage is disabled.
    }
  }

  function money(amountMinor, withUnit = false, showPlus = false) {
    return `${model.formatAmount(amountMinor, { plus: showPlus })}${withUnit ? ' CR' : ''}`;
  }

  function shortTime(value) {
    if (!value) return 'Just now';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'Recently';
    return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(date);
  }

  function currentMember() {
    return state.members[actorId];
  }

  function fillActorSelect() {
    $('#actor-select').innerHTML = memberOrder.map((id) =>
      `<option value="${id}">${escapeHTML(state.members[id].name)}</option>`).join('');
    $('#actor-select').value = actorId;
    $('#actor-avatar').textContent = state.members[actorId].name.split(' ').map((part) => part[0]).join('').slice(0, 2);
  }

  function fillCounterpartySelect(preferred) {
    const select = $('#counterparty-select');
    const choices = memberOrder.filter((id) => id !== actorId);
    select.innerHTML = choices.map((id) => `<option value="${id}">${escapeHTML(state.members[id].name)}</option>`).join('');
    select.value = choices.includes(preferred) ? preferred : choices[0];
  }

  function updateDirectionHint() {
    const direction = $('#direction-select').value;
    const counterpartyId = $('#counterparty-select').value;
    const counterparty = state.members[counterpartyId];
    const payer = direction === 'pay' ? currentMember() : counterparty;
    const previewLabel = direction === 'pay' ? 'YOUR AVAILABLE CREDIT' : `${counterparty.name.toUpperCase()} · NO RESERVATION`;
    $('#available-preview').innerHTML = `<span>${escapeHTML(previewLabel)}</span><strong>${money(model.available(state, payer.id), true)}</strong>`;
    $('#direction-note').textContent = direction === 'pay'
      ? 'As the payer, your proposal reserves this amount while it is open. The other member must accept before it posts.'
      : `This request does not reserve ${counterparty.name}’s available credit. Their capacity is checked again if they accept.`;
  }

  function accountCard(id) {
    const account = state.members[id];
    const availableMinor = model.available(state, id);
    const reservedMinor = model.reserved(state, id);
    const signClass = account.balanceMinor < 0 ? 'negative' : '';
    const initials = account.name.split(' ').map((part) => part[0]).join('').slice(0, 2);
    return `<article class="account-card">
      <div class="account-top"><span class="member-avatar ${id}" aria-hidden="true">${escapeHTML(initials)}</span><span class="account-name"><strong>${escapeHTML(account.name)}</strong><small>${escapeHTML(account.role)}</small></span></div>
      <div class="account-value ${signClass}">${money(availableMinor)}<small> CR</small></div>
      <div class="account-caption">Available credit</div>
      <div class="account-meta"><span>Balance <strong>${money(account.balanceMinor)}</strong></span><span>Limit <strong>${money(account.limitMinor)}</strong></span>${reservedMinor > 0 ? `<span>Held <strong>${money(reservedMinor)}</strong></span>` : ''}</div>
    </article>`;
  }

  function tradeSummary(trade) {
    const proposer = state.members[trade.proposerId].name;
    const other = state.members[trade.counterpartyId].name;
    return trade.direction === 'pay'
      ? `${proposer} proposed to pay ${other}`
      : `${proposer} requested payment from ${other}`;
  }

  function statusName(status) {
    return ({ proposed: 'Open', completed: 'Completed', declined: 'Declined', cancelled: 'Withdrawn' })[status] || status;
  }

  function statusClass(status) {
    return status === 'proposed' ? '' : status;
  }

  function tradeActions(trade) {
    if (trade.status !== 'proposed') return '';
    if (actorId === trade.counterpartyId) {
      return `<button class="small-button" type="button" data-action="accept" data-trade="${trade.id}">Accept &amp; post</button><button class="small-button danger" type="button" data-action="decline" data-trade="${trade.id}">Decline</button>`;
    }
    if (actorId === trade.proposerId) {
      return `<button class="small-button secondary" type="button" data-action="cancel" data-trade="${trade.id}">Withdraw</button>`;
    }
    return `<span class="trade-direction">Waiting for ${escapeHTML(state.members[trade.counterpartyId].name.split(' ')[0])}</span>`;
  }

  function tradeRow(trade) {
    const who = `<span class="member-avatar ${trade.proposerId}" aria-hidden="true">${escapeHTML(state.members[trade.proposerId].name.split(' ').map((part) => part[0]).join('').slice(0, 2))}</span>`;
    const held = trade.status === 'proposed' && trade.reservePayer
      ? `<small> · ${escapeHTML(state.members[trade.payerId].name.split(' ')[0])}’s credit held</small>` : '';
    return `<article class="trade-row">
      <div><span class="trade-id">${escapeHTML(trade.id)} · ${escapeHTML(shortTime(trade.createdAt))}</span><div class="trade-primary">${who}<span><strong>${escapeHTML(tradeSummary(trade))}</strong><small>${escapeHTML(trade.note || 'No note')}${held}</small></span></div></div>
      <div><div class="trade-label">AMOUNT</div><div class="trade-amount">${money(trade.amountMinor)} CR</div></div>
      <div><div class="trade-label">DIRECTION</div><div class="trade-direction">${escapeHTML(state.members[trade.payerId].name.split(' ')[0])} pays ${escapeHTML(state.members[trade.payeeId].name.split(' ')[0])}</div></div>
      <div class="trade-actions">${tradeActions(trade)}<span class="status-pill ${statusClass(trade.status)} trade-status">${escapeHTML(statusName(trade.status))}</span></div>
    </article>`;
  }

  function renderPending() {
    const open = state.trades.filter((trade) => trade.status === 'proposed');
    $('#pending-count').textContent = String(open.length);
    $('#open-count').textContent = String(open.length);
    $('#pending-list').innerHTML = open.length
      ? open.slice(0, 3).map((trade) => `<article class="pending-item"><div class="pending-item-top"><strong>${escapeHTML(state.members[trade.proposerId].name.split(' ')[0])} → ${escapeHTML(state.members[trade.counterpartyId].name.split(' ')[0])}</strong><span class="amount">${money(trade.amountMinor)}</span></div><p>${escapeHTML(trade.note || tradeSummary(trade))}${trade.reservePayer ? ` · ${escapeHTML(state.members[trade.payerId].name.split(' ')[0])}’s credit held` : ' · no credit held'}</p></article>`).join('')
      : '<div class="empty-hint">No open proposals.<br>Start one above to see it here.</div>';
  }

  function activityText(item) {
    const actor = state.members[item.actorId]?.name || 'A member';
    const trade = state.trades.find((entry) => entry.id === item.tradeId);
    if (!trade) return `${actor} updated a trade.`;
    const peer = state.members[trade.proposerId === item.actorId ? trade.counterpartyId : trade.proposerId].name;
    const action = ({ proposed: 'proposed a trade with', accepted: 'accepted a trade with', declined: 'declined a trade from', cancelled: 'withdrew a trade with' })[item.event] || 'updated a trade with';
    return `<strong>${escapeHTML(actor.split(' ')[0])}</strong> ${action} ${escapeHTML(peer.split(' ')[0])}.`;
  }

  function renderActivity() {
    const items = state.activity.slice(0, 5);
    $('#activity-list').innerHTML = items.length
      ? items.map((item) => `<div class="activity-item"><span class="activity-icon ${escapeHTML(item.event)}" aria-hidden="true">${item.event === 'accepted' ? '✓' : item.event === 'declined' ? '×' : item.event === 'cancelled' ? '↶' : '↗'}</span><p>${activityText(item)}<small>${escapeHTML(shortTime(item.at))} · ${escapeHTML(item.tradeId)}</small></p></div>`).join('')
      : '<div class="empty-hint">Trade updates will appear here.</div>';
  }

  function renderTrades() {
    const filter = $('#trade-filter').value;
    const rows = state.trades.filter((trade) => filter === 'all' || trade.status === filter);
    $('#trade-summary').textContent = state.trades.length
      ? `${state.trades.length} total · ${state.trades.filter((trade) => trade.status === 'completed').length} completed`
      : 'No activity yet';
    $('#trade-list').innerHTML = rows.length
      ? rows.map(tradeRow).join('')
      : `<div class="empty-hint">${state.trades.length ? 'No proposals match this status.' : 'No trades yet. Create a proposal to begin the walkthrough.'}</div>`;
  }

  function renderLedger() {
    const completed = state.trades.filter((trade) => trade.status === 'completed').length;
    const net = state.entries.reduce((sum, entry) => sum + entry.amountMinor, 0);
    $('#ledger-summary').innerHTML = `<div class="summary-card"><span>Completed trades</span><strong>${completed}</strong></div><div class="summary-card"><span>Posted entries</span><strong>${state.entries.length}</strong></div><div class="summary-card"><span>Net posted change</span><strong>${money(net)} CR</strong></div>`;
    $('#ledger-body').innerHTML = state.entries.length
      ? state.entries.map((entry) => `<tr><td><strong>${escapeHTML(entry.id)}</strong></td><td>${escapeHTML(entry.tradeId)}</td><td>${escapeHTML(state.members[entry.memberId].name)}</td><td>${escapeHTML(entry.role)}</td><td class="number-cell ${entry.amountMinor < 0 ? 'negative' : 'positive'}">${money(entry.amountMinor, false, true)} CR</td><td>${escapeHTML(shortTime(entry.at))}</td></tr>`).join('')
      : '<tr><td colspan="6" class="empty-hint">Accept a proposal to post the first paired entries.</td></tr>';
  }

  function render() {
    fillActorSelect();
    fillCounterpartySelect($('#counterparty-select').value);
    updateDirectionHint();
    $('#account-grid').innerHTML = memberOrder.map(accountCard).join('');
    renderPending();
    renderActivity();
    renderTrades();
    renderLedger();
  }

  function showView(view, updateHash = true) {
    if (!names[view]) return;
    document.querySelectorAll('[data-page]').forEach((section) => section.classList.toggle('hidden', section.dataset.page !== view));
    document.querySelectorAll('.nav-link[data-view]').forEach((button) => {
      const active = button.dataset.view === view;
      button.classList.toggle('active', active);
      if (active) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    });
    $('#crumb-title').textContent = names[view];
    if (updateHash && location.hash !== `#${view}`) history.replaceState(null, '', `#${view}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function notify(message) {
    const toast = $('#toast');
    toast.textContent = message;
    toast.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('visible'), 3200);
  }

  function setError(message) {
    const slot = $('#form-message');
    slot.textContent = message;
    slot.classList.add('error');
  }

  document.querySelectorAll('.nav-link[data-view]').forEach((button) => button.addEventListener('click', () => showView(button.dataset.view)));
  window.addEventListener('hashchange', () => showView(location.hash.slice(1), false));
  document.querySelectorAll('[data-go-view]').forEach((button) => button.addEventListener('click', () => {
    showView(button.dataset.goView);
    if (button.dataset.goView === 'overview' && button.classList.contains('primary-button')) $('#counterparty-select').focus();
  }));

  $('#actor-select').addEventListener('change', (event) => {
    actorId = event.target.value;
    try { sessionStorage.setItem('circula-demo-actor', actorId); } catch (_) { /* session state is optional */ }
    fillCounterpartySelect($('#counterparty-select').value);
    render();
  });
  $('#counterparty-select').addEventListener('change', updateDirectionHint);
  $('#direction-select').addEventListener('change', updateDirectionHint);
  $('#trade-filter').addEventListener('change', renderTrades);

  $('#proposal-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const message = $('#form-message');
    message.textContent = '';
    message.classList.remove('error');
    try {
      const trade = model.createProposal(state, {
        proposerId: actorId,
        counterpartyId: $('#counterparty-select').value,
        direction: $('#direction-select').value,
        amountMinor: model.parseAmount($('#amount-input').value),
        note: $('#note-input').value,
      });
      save();
      render();
      message.textContent = trade.reservePayer
        ? `${trade.id} is open. Your amount is reserved until it is accepted, declined, or withdrawn.`
        : `${trade.id} is open. The other member’s capacity has not been reserved.`;
      notify(`${trade.id} created · waiting for ${state.members[trade.counterpartyId].name.split(' ')[0]}`);
      showView('trades');
    } catch (error) {
      setError(error.message);
    }
  });

  $('#fill-example').addEventListener('click', () => {
    actorId = 'maya';
    try { sessionStorage.setItem('circula-demo-actor', actorId); } catch (_) { /* optional */ }
    fillActorSelect();
    fillCounterpartySelect('leo');
    $('#direction-select').value = 'pay';
    $('#amount-input').value = '25.00';
    $('#note-input').value = 'Bread and garden vegetables';
    updateDirectionHint();
    $('#counterparty-select').focus();
    notify('Example filled. Create the proposal, then switch to Leo to respond.');
  });

  $('#reset-button').addEventListener('click', () => {
    state = model.createInitialState();
    actorId = 'maya';
    try {
      localStorage.removeItem(STORAGE_KEY);
      sessionStorage.removeItem('circula-demo-actor');
    } catch (_) { /* in-memory reset still succeeds */ }
    $('#proposal-form').reset();
    $('#trade-filter').value = 'all';
    fillCounterpartySelect('leo');
    render();
    showView('overview');
    notify('The sample network has been reset.');
  });

  $('#trade-list').addEventListener('click', (event) => {
    const button = event.target.closest('[data-action][data-trade]');
    if (!button) return;
    const { action, trade: tradeId } = button.dataset;
    try {
      if (action === 'accept') model.acceptProposal(state, tradeId, actorId);
      else if (action === 'decline') model.declineProposal(state, tradeId, actorId);
      else if (action === 'cancel') model.cancelProposal(state, tradeId, actorId);
      else return;
      save();
      render();
      const trade = state.trades.find((item) => item.id === tradeId);
      notify(action === 'accept' ? `${tradeId} completed. Two ledger entries were posted.` : `${tradeId} ${action === 'cancel' ? 'withdrawn' : 'declined'}; no entries were posted.`);
    } catch (error) {
      notify(error.message);
    }
  });

  render();
  const initialView = location.hash.slice(1);
  showView(names[initialView] ? initialView : 'overview', false);
})();
