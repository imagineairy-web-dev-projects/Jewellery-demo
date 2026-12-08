/**
 * BOP Shared State & Persistence Manager (Calcutta Jewellers Prototype)
 * Single source of truth backed by versioned localStorage.
 * Works in browser (<script>) via window.BOP and in Node.js for automated tests.
 */
(function (root) {
  'use strict';

  const BOP = (root.BOP = root.BOP || {});

  const SCHEMA_VERSION = 1;
  const STORAGE_KEY = 'cj_bop_prototype_state_v1';

  const REQUIRED_ARRAYS = [
    'locations',
    'users',
    'categories',
    'products',
    'suppliers',
    'customers',
    'purchaseOrders',
    'grns',
    'inventory',
    'stockMovements',
    'barcodeRecords',
    'stockTransfers',
    'stockCounts',
    'sales',
    'salesReturns',
    'payments',
    'expenses',
    'activityHistory',
    'notifications'
  ];

  let _state = null;
  const _listeners = new Set();

  function getStorage() {
    if (typeof root.localStorage !== 'undefined') {
      return root.localStorage;
    }
    return null;
  }

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function isValidState(candidate) {
    if (!candidate || typeof candidate !== 'object') return false;
    if (typeof candidate.schemaVersion !== 'number') return false;
    if (!candidate.organisation || typeof candidate.organisation !== 'object') return false;
    if (!candidate.config || typeof candidate.config !== 'object') return false;
    for (let i = 0; i < REQUIRED_ARRAYS.length; i++) {
      if (!Array.isArray(candidate[REQUIRED_ARRAYS[i]])) {
        return false;
      }
    }
    return true;
  }

  /**
   * Fill missing config keys from the current seed without overwriting explicit values
   * (including intentional `false`). Prevents stale localStorage (same schemaVersion)
   * from dropping flags such as cm12Integrated and showing "Not yet integrated (CM-12)".
   */
  function ensureConfigDefaults(state) {
    if (!state || typeof state !== 'object') return state;
    if (!state.config || typeof state.config !== 'object') {
      state.config = {};
    }
    if (typeof BOP.createSeedData === 'function') {
      const fresh = BOP.createSeedData();
      const seedCfg = (fresh && fresh.config) || {};
      Object.keys(seedCfg).forEach(function (key) {
        if (state.config[key] === undefined) {
          state.config[key] = deepClone(seedCfg[key]);
        }
      });
    } else {
      if (state.config.cm12Integrated === undefined) state.config.cm12Integrated = true;
      if (state.config.grnContributesPayable === undefined) state.config.grnContributesPayable = true;
    }
    return state;
  }

  function migrateState(loaded) {
    const migrated = deepClone(loaded);
    if (!migrated.counters || typeof migrated.counters !== 'object') {
      migrated.counters = {};
    }
    if (!migrated.session || typeof migrated.session !== 'object') {
      migrated.session = {
        activeLocationId: 'LOC-ST-01',
        activeUserId: 'USR-001'
      };
    }
    if (!migrated.accounting && typeof BOP.createSeedData === 'function') {
      const fresh = BOP.createSeedData();
      if (fresh && fresh.accounting) {
        migrated.accounting = fresh.accounting;
      }
    }
    ensureConfigDefaults(migrated);
    migrated.schemaVersion = SCHEMA_VERSION;
    return migrated;
  }

  function notify() {
    const snapshot = _state;
    _listeners.forEach(function (fn) {
      try {
        fn(snapshot);
      } catch (err) {
        if (typeof console !== 'undefined' && console.error) {
          console.error('[BOP.state] Subscriber error:', err);
        }
      }
    });
  }

  function save() {
    const storage = getStorage();
    if (!storage || !_state) return false;
    try {
      _state.lastUpdatedAt = new Date().toISOString();
      storage.setItem(STORAGE_KEY, JSON.stringify(_state));
      return true;
    } catch (err) {
      if (typeof console !== 'undefined' && console.error) {
        console.error('[BOP.state] Failed to persist state:', err);
      }
      return false;
    }
  }

  function createFreshSeed() {
    if (typeof BOP.createSeedData !== 'function') {
      throw new Error('BOP.createSeedData is not loaded. Include js/core/seed.js before initializing state.');
    }
    const seed = deepClone(BOP.createSeedData());
    seed.schemaVersion = SCHEMA_VERSION;
    seed.seededAt = new Date().toISOString();
    seed.lastUpdatedAt = seed.seededAt;
    return seed;
  }

  function init(options) {
    const opts = options || {};
    if (_state && !opts.forceReload) {
      return _state;
    }

    const storage = getStorage();
    let loaded = null;

    if (storage && !opts.reset) {
      try {
        const raw = storage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (isValidState(parsed)) {
            loaded = parsed.schemaVersion === SCHEMA_VERSION ? parsed : migrateState(parsed);
          }
        }
      } catch (err) {
        if (typeof console !== 'undefined' && console.warn) {
          console.warn('[BOP.state] Corrupted localStorage detected, restoring demo seed:', err);
        }
        loaded = null;
      }
    }

    if (!loaded) {
      _state = createFreshSeed();
      save();
    } else {
      _state = ensureConfigDefaults(loaded);
      // Persist repaired defaults so CM-09/CM-03 balance panels stay integrated across reloads.
      save();
    }

    return _state;
  }

  function getState() {
    if (!_state) {
      return init();
    }
    return _state;
  }

  function updateState(updater) {
    const current = getState();
    const draft = deepClone(current);
    const result = updater(draft);
    _state = result && typeof result === 'object' ? result : draft;
    save();
    notify();
    return _state;
  }

  function resetDemoData() {
    _state = createFreshSeed();
    save();
    notify();
    return _state;
  }

  function subscribe(listener) {
    if (typeof listener !== 'function') {
      return function () {};
    }
    _listeners.add(listener);
    return function () {
      _listeners.delete(listener);
    };
  }

  function nextRef(prefix, counterKey, padLength) {
    const pad = padLength || 4;
    const key = counterKey || prefix;
    const state = getState();
    if (!state.counters) state.counters = {};
    const nextVal = (state.counters[key] || 0) + 1;
    state.counters[key] = nextVal;
    const padded = String(nextVal).padStart(pad, '0');
    return prefix + '-' + padded;
  }

  function setActiveContext(ctx) {
    return updateState(function (draft) {
      draft.session = Object.assign({}, draft.session || {}, ctx || {});
    });
  }

  BOP.SCHEMA_VERSION = SCHEMA_VERSION;
  BOP.STORAGE_KEY = STORAGE_KEY;
  BOP.init = init;
  BOP.getState = getState;
  BOP.updateState = updateState;
  BOP.save = save;
  BOP.resetDemoData = resetDemoData;
  BOP.subscribe = subscribe;
  BOP.nextRef = nextRef;
  BOP.setActiveContext = setActiveContext;
  BOP.deepClone = deepClone;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = BOP;
  }
})(typeof window !== 'undefined' ? window : globalThis);
