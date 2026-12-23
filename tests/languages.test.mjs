import assert from "node:assert/strict";
import test from "node:test";
import { loadMessages, isLanguage, languageNames, translator } from "../src/lib/i18n-context.ts";
import { filterPrices } from "../src/lib/prices.ts";

const MESSAGES = Object.fromEntries(await Promise.all(
  Object.entries(loadMessages).map(async ([code, load]) => [code, await load()]),
));

test("the language menu and stored preferences support exactly the six locales", () => {
  const codes = ["en", "kn", "te", "hi", "ta", "ml"];
  assert.deepEqual(Object.keys(languageNames), codes);
  assert.deepEqual(Object.keys(MESSAGES), codes);
  for (const code of codes) assert.ok(isLanguage(code));
  for (const code of [null, "", "xx", "__proto__", "constructor"]) assert.equal(isLanguage(code), false);
});

test("every locale has complete messages and preserves template placeholders", () => {
  const placeholders = text => text.match(/\{\w+\}/g)?.sort() ?? [];
  for (const [lang, messages] of Object.entries(MESSAGES)) {
    assert.deepEqual(Object.keys(messages).sort(), Object.keys(MESSAGES.en).sort());
    for (const [key, value] of Object.entries(messages)) {
      assert.ok(value.trim(), lang + " " + key);
      assert.deepEqual(placeholders(value), placeholders(MESSAGES.en[key]), lang + " " + key);
      if (lang !== "en") assert.notEqual(value, MESSAGES.en[key], lang + " " + key);
    }
  }
});

test("localised search and English search find the same record without changing its data", () => {
  const prices = [{ item: "1BHK Rent", category: "Housing", area: "Hebbal" }];
  for (const code of Object.keys(languageNames)) {
    const { t, label } = translator(code, MESSAGES[code]);
    assert.equal(label("Hebbal"), "Hebbal");
    for (const query of [t("rent"), t("catHousing"), "Rent", "Housing"]) {
      assert.deepEqual(filterPrices(prices, "Hebbal", query, label), prices);
      assert.deepEqual(filterPrices(prices, "Whitefield", query, label), []);
    }
  }
  assert.equal(prices[0].item, "1BHK Rent");
});
