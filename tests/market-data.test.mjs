import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import ts from 'typescript';

const source = readFileSync(new URL('../src/lib/market-data.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;

function loadMarketData({ fetch = async () => { throw new Error('offline'); }, supabase } = {}) {
  const exports = {};
  vm.runInNewContext(compiled, {
    exports,
    require: () => ({ isSupabaseConfigured: Boolean(supabase), supabase }),
    fetch,
  });
  return exports;
}

test('offline property pages contain each listing once and stop at the end', async () => {
  const { fetchProperties } = loadMarketData();
  const pages = await Promise.all([1, 2, 3, 4].map(page => fetchProperties('', 4, page)));
  assert.deepEqual(pages.map(page => page.length), [4, 4, 1, 0]);
  assert.equal(new Set(pages.flat().map(p => JSON.stringify(p))).size, 9);
  assert.equal((await fetchProperties('', 9, 2)).length, 0);
});

test('location filtering happens before fallback pagination', async () => {
  const { fetchProperties } = loadMarketData();
  const first = await fetchProperties(' indiranagar ', 1, 1);
  const second = await fetchProperties(' indiranagar ', 1, 2);
  assert.equal(first[0].location, 'Indiranagar');
  assert.notEqual(first[0].area, second[0].area);
  assert.equal((await fetchProperties(' indiranagar ', 1, 3)).length, 0);
});

test('successful empty API pages do not substitute fallback records', async () => {
  const { fetchProperties } = loadMarketData({
    fetch: async () => ({ ok: true, json: async () => [] }),
  });
  assert.equal((await fetchProperties('', 9, 2)).length, 0);
});

test('successful empty Supabase pages do not request the API', async () => {
  const query = {
    select() { return this; }, order() { return this; },
    range() { return Promise.resolve({ data: [], error: null }); },
  };
  let requests = 0;
  const { fetchProperties } = loadMarketData({
    supabase: { from: () => query },
    fetch: async () => { requests++; throw new Error('unexpected API request'); },
  });
  assert.equal((await fetchProperties('', 9, 2)).length, 0);
  assert.equal(requests, 0);
});

test('restaurant fallback still returns all six entries and ends on page two', async () => {
  const { fetchRestaurants } = loadMarketData();
  assert.equal((await fetchRestaurants('', 6, 1)).length, 6);
  assert.equal((await fetchRestaurants('', 6, 2)).length, 0);
});

test('repairMojibake decodes multi-encoded UTF-8 strings without altering clean text', async () => {
  const { repairMojibake, fetchRestaurants } = loadMarketData({
    supabase: {
      from: () => ({
        select() { return this; },
        order() { return this; },
        range() {
          return Promise.resolve({
            data: [{
              name: 'SantÃƒÂƒÃ‚ÂƒÃƒÂ‚Ã‚ÂƒÃƒÂƒÃ‚Â‚ÃƒÂ‚Ã‚Â© Spa Cuisine',
              address: 'Sarjapur ÃƒÂƒÃ‚ÂƒÃƒÂ‚Ã‚ÂƒÃƒÂƒÃ‚Â‚ÃƒÂ‚Ã‚Â‚ÃƒÂƒÃ‚ÂƒÃƒÂ‚Ã‚Â‚ÃƒÂƒÃ‚Â‚ÃƒÂ‚Ã‚Â– Marathahalli',
              location: 'Indiranagar',
              rating: 4.9,
              votes: 246,
              cost_for_two: 1000,
              cuisines: 'Healthy Food',
              rest_type: 'Casual Dining',
            }],
            error: null,
          });
        },
      }),
    },
  });

  assert.equal(repairMojibake('CafÃ© Felix'), 'Café Felix');
  assert.equal(repairMojibake('PiÃƒÂƒÃ‚ÂƒÃƒÂ‚Ã‚Â±ata'), 'Piñata');
  assert.equal(repairMojibake('Byg Brewski Brewing Company'), 'Byg Brewski Brewing Company');

  const [row] = await fetchRestaurants('', 6, 1);
  assert.equal(row.name, 'Santé Spa Cuisine');
  assert.equal(row.address, 'Sarjapur – Marathahalli');
});

test('fallback property and restaurant filters support BHK, price/sq ft sort, rating, cuisine, and cost', async () => {
  const { fetchProperties, fetchRestaurants } = loadMarketData();

  const bhk2 = await fetchProperties('', 20, 1, { bhk: 2, sortBy: 'psf_asc' });
  assert.ok(bhk2.length > 0);
  assert.ok(bhk2.every((p) => p.bhk === 2));
  for (let i = 1; i < bhk2.length; i += 1) {
    assert.ok(bhk2[i - 1].price / bhk2[i - 1].area <= bhk2[i].price / bhk2[i].area);
  }

  const southIndian = await fetchRestaurants('', 20, 1, {
    cuisine: 'south indian',
    minRating: 4.4,
    maxCost: 300,
    sortBy: 'cost_asc',
  });
  assert.equal(southIndian.length, 1);
  assert.equal(southIndian[0].name, 'CTR Shri Sagar');
});
