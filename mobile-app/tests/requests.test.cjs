const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

const source = fs.readFileSync(path.resolve(__dirname, '../src/requests/services/requestsService.ts'), 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;
function load(api) {
  const exports = {};
  vm.runInNewContext(compiled, {
    exports,
    require(name) { assert.equal(name, '../../services/api'); return { api }; },
  });
  return exports;
}

test('empty live request feed stays empty without inventing alerts or a mission', async () => {
  const payload = { alerts: [], activeMission: null, activeCount: 0, unreadAlertsCount: 0 };
  const service = load({ authGet: async endpoint => {
    assert.equal(endpoint, '/requests/me'); return { data: payload };
  } });
  assert.equal(await service.fetchRequestsData(), payload);
});

test('request feed preserves server eligibility, selected groups and recorded mission data', async () => {
  const payload = {
    alerts: [{ id: '8', bloodGroups: ['O+', 'O-'], unitsNeeded: 3, canAccept: false,
      acceptanceBlockedReason: 'Your recorded donation interval has not passed.', nextEligibleDate: '2027-03-10' }],
    activeMission: { id: '9', status: 'En Route', location: { latitude: 6.6879, longitude: 80.3922 } },
    activeCount: 1, unreadAlertsCount: 1,
  };
  const service = load({ authGet: async () => ({ data: payload }) });
  assert.equal(await service.fetchRequestsData(), payload);
});

test('malformed request feeds are rejected with a useful error', async () => {
  for (const data of [undefined, null, {}, { alerts: null }, { alerts: {} }]) {
    const service = load({ authGet: async () => ({ data }) });
    await assert.rejects(service.fetchRequestsData(), /We could not load blood requests\. Please try again\./);
  }
});

test('request read failures propagate without reporting a successful empty feed', async () => {
  const failure = new Error('Service temporarily unavailable');
  const service = load({ authGet: async () => { throw failure; } });
  await assert.rejects(service.fetchRequestsData(), error => error === failure);
});

test('accepted and declined responses use authenticated writes and return the server outcome', async () => {
  for (const status of ['accepted', 'declined']) {
    const result = { success: true, message: 'Response saved' };
    const service = load({ authPost: async (endpoint, body) => {
      assert.equal(endpoint, '/requests/42/respond'); assert.equal(body.status, status);
      return { data: result };
    } });
    assert.equal(await service.respondToAlertRequest('42', status), result);
  }
});

test('coordinator notification sends the donor reason to the active mission endpoint', async () => {
  const result = { success: true, message: 'Coordinator notified' };
  const service = load({ authPost: async (endpoint, body) => {
    assert.equal(endpoint, '/requests/mission/42/notify'); assert.equal(body.reason, 'Running late');
    return { data: result };
  } });
  assert.equal(await service.notifyMissionCoordinator('42', 'Running late'), result);
});

test('mission cancellation uses its own authenticated endpoint with no fabricated outcome', async () => {
  const result = { success: true, message: 'Mission cancelled' };
  const service = load({ authPost: async (endpoint, body) => {
    assert.equal(endpoint, '/requests/mission/42/cancel'); assert.equal(JSON.stringify(body), '{}');
    return { data: result };
  } });
  assert.equal(await service.cancelMission('42'), result);
});

test('failed response, notification and cancellation writes are not replayed or reported as successful', async () => {
  for (const action of [
    service => service.respondToAlertRequest('42', 'accepted'),
    service => service.notifyMissionCoordinator('42', 'Running late'),
    service => service.cancelMission('42'),
  ]) {
    let attempts = 0;
    const failure = new Error('Check the saved state before retrying');
    const service = load({ authPost: async () => { attempts++; throw failure; } });
    await assert.rejects(action(service), error => error === failure);
    assert.equal(attempts, 1);
  }
});
