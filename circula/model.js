(function exposeCirculaDemoModel(root) {
  'use strict';

  const MAX_TRANSACTION_MINOR = 50000;

  function createInitialState() {
    return {
      network: { name: 'Harbor Commons', unit: 'credit', symbol: 'CR' },
      members: {
        maya: { id: 'maya', name: 'Maya Chen', role: 'Gardener', balanceMinor: 25000, limitMinor: 50000 },
        leo: { id: 'leo', name: 'Leo Okafor', role: 'Repairer', balanceMinor: -10000, limitMinor: 30000 },
        nia: { id: 'nia', name: 'Nia Patel', role: 'Baker', balanceMinor: -15000, limitMinor: 40000 },
      },
      trades: [],
      entries: [],
      activity: [],
      nextTradeNumber: 1001,
    };
  }

  function member(state, id) {
    const found = state.members[id];
    if (!found) throw new Error('Choose a member in this sample network.');
    return found;
  }

  function reserved(state, memberId) {
    return state.trades.reduce((sum, trade) => {
      if (trade.status === 'proposed' && trade.reservePayer && trade.payerId === memberId) {
        return sum + trade.amountMinor;
      }
      return sum;
    }, 0);
  }

  function available(state, memberId) {
    const account = member(state, memberId);
    return account.balanceMinor + account.limitMinor - reserved(state, memberId);
  }

  function findTrade(state, tradeId) {
    const trade = state.trades.find((item) => item.id === tradeId);
    if (!trade) throw new Error('That sample proposal could not be found.');
    return trade;
  }

  function requireOpen(trade) {
    if (trade.status !== 'proposed') throw new Error('This proposal is no longer open.');
  }

  function addActivity(state, event, trade, actorId, detail) {
    state.activity.unshift({
      id: `${trade.id}-${state.activity.length + 1}`,
      event,
      tradeId: trade.id,
      actorId,
      detail,
      at: new Date().toISOString(),
    });
  }

  function createProposal(state, input) {
    const proposer = member(state, input.proposerId);
    const counterparty = member(state, input.counterpartyId);
    if (proposer.id === counterparty.id) throw new Error('Choose another member for this proposal.');
    if (input.direction !== 'pay' && input.direction !== 'request') {
      throw new Error('Choose whether you will pay or request payment.');
    }
    if (!Number.isSafeInteger(input.amountMinor) || input.amountMinor <= 0) {
      throw new Error('Enter an amount greater than zero, using at most two decimal places.');
    }
    if (input.amountMinor > MAX_TRANSACTION_MINOR) {
      throw new Error('The sample network limit is 500.00 credits per trade.');
    }
    const note = String(input.note || '').trim();
    if (note.length > 160) throw new Error('Keep the note to 160 characters or fewer.');

    const payer = input.direction === 'pay' ? proposer : counterparty;
    const payee = input.direction === 'pay' ? counterparty : proposer;
    const currentCapacity = available(state, payer.id);
    if (currentCapacity < input.amountMinor) {
      throw new Error(`${payer.name} does not have enough available credit for this proposal.`);
    }

    if (input.direction === 'request') {
      const alreadyRequested = state.trades.reduce((sum, trade) => {
        if (trade.status === 'proposed' && !trade.reservePayer &&
            trade.proposerId === proposer.id && trade.payerId === payer.id) {
          return sum + trade.amountMinor;
        }
        return sum;
      }, 0);
      if (alreadyRequested + input.amountMinor > currentCapacity) {
        throw new Error('Open requests from you to this member already use the available request capacity.');
      }
    }

    const id = `TX-${state.nextTradeNumber++}`;
    const trade = {
      id,
      proposerId: proposer.id,
      counterpartyId: counterparty.id,
      payerId: payer.id,
      payeeId: payee.id,
      direction: input.direction,
      amountMinor: input.amountMinor,
      note,
      status: 'proposed',
      reservePayer: input.direction === 'pay',
      createdAt: new Date().toISOString(),
    };
    state.trades.unshift(trade);
    addActivity(state, 'proposed', trade, proposer.id,
      trade.reservePayer ? 'Proposed payment; payer capacity reserved.' : 'Requested payment; payer capacity is not reserved.');
    return trade;
  }

  function acceptProposal(state, tradeId, actorId) {
    const trade = findTrade(state, tradeId);
    requireOpen(trade);
    if (actorId !== trade.counterpartyId) throw new Error('Only the other member can accept this proposal.');
    const payer = member(state, trade.payerId);
    const payee = member(state, trade.payeeId);

    // Match service settlement semantics: every accepted payment is checked
    // against the payer's posted balance plus limit. Other proposal holds do
    // not block settlement here; a different proposal may then fail when it
    // reaches acceptance.
    if (payer.balanceMinor - trade.amountMinor + payer.limitMinor < 0) {
      throw new Error(`${payer.name} no longer has enough available credit to complete this trade.`);
    }

    payer.balanceMinor -= trade.amountMinor;
    payee.balanceMinor += trade.amountMinor;
    trade.status = 'completed';
    trade.acceptedAt = new Date().toISOString();
    const postingAt = trade.acceptedAt;
    state.entries.unshift(
      { id: `${trade.id}-P`, tradeId: trade.id, memberId: payer.id, role: 'Payer', amountMinor: -trade.amountMinor, at: postingAt },
      { id: `${trade.id}-R`, tradeId: trade.id, memberId: payee.id, role: 'Payee', amountMinor: trade.amountMinor, at: postingAt },
    );
    addActivity(state, 'accepted', trade, actorId, 'Accepted; equal and opposite ledger entries posted.');
    return trade;
  }

  function declineProposal(state, tradeId, actorId) {
    const trade = findTrade(state, tradeId);
    requireOpen(trade);
    if (actorId !== trade.counterpartyId) throw new Error('Only the other member can decline this proposal.');
    trade.status = 'declined';
    trade.closedAt = new Date().toISOString();
    addActivity(state, 'declined', trade, actorId, 'Declined; no ledger entries were posted.');
    return trade;
  }

  function cancelProposal(state, tradeId, actorId) {
    const trade = findTrade(state, tradeId);
    requireOpen(trade);
    if (actorId !== trade.proposerId) throw new Error('Only the proposer can withdraw this proposal.');
    trade.status = 'cancelled';
    trade.closedAt = new Date().toISOString();
    addActivity(state, 'cancelled', trade, actorId, 'Withdrawn; any proposal reservation was released.');
    return trade;
  }

  function parseAmount(value) {
    const text = String(value).trim();
    if (!/^\d+(?:\.\d{1,2})?$/.test(text)) {
      throw new Error('Enter a positive amount with no more than two decimal places.');
    }
    const [whole, fraction = ''] = text.split('.');
    const amount = Number(whole) * 100 + Number((fraction + '00').slice(0, 2));
    if (!Number.isSafeInteger(amount) || amount <= 0) throw new Error('Enter an amount greater than zero.');
    return amount;
  }

  function formatAmount(amountMinor, options = {}) {
    const abs = Math.abs(amountMinor);
    const dollars = Math.floor(abs / 100);
    const cents = String(abs % 100).padStart(2, '0');
    const sign = amountMinor < 0 ? '−' : options.plus && amountMinor > 0 ? '+' : '';
    return `${sign}${dollars.toLocaleString('en-US')}.${cents}`;
  }

  const api = {
    MAX_TRANSACTION_MINOR,
    createInitialState,
    createProposal,
    acceptProposal,
    declineProposal,
    cancelProposal,
    available,
    reserved,
    parseAmount,
    formatAmount,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.CirculaDemoModel = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
