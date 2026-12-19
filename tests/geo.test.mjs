import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { haversineKm, nearestMetroStation } from "../src/lib/geo.ts";

test("haversineKm and nearestMetroStation identify closest station accurately", () => {
  const stations = [
    { name: "Indiranagar", lat: 12.9784, lng: 77.6387, line: "purple" },
    { name: "Whitefield", lat: 12.9956, lng: 77.7575, line: "purple" },
    { name: "Jayanagar", lat: 12.9299, lng: 77.5801, line: "green" },
  ];
  assert.equal(haversineKm([12.9784, 77.6408], [12.9784, 77.6408]), 0);
  const nearest = nearestMetroStation([12.9784, 77.6408], stations);
  assert.equal(nearest.station.name, "Indiranagar");
  assert.ok(nearest.distanceKm < 0.5);
  assert.equal(nearestMetroStation([12.97, 77.6], []), null);
});

test("shipped BBMP and Namma Metro GeoJSON files are valid and compact", () => {
  const bbmp = JSON.parse(readFileSync(new URL("../public/data/bbmp-wards.geojson", import.meta.url), "utf8"));
  assert.equal(bbmp.type, "FeatureCollection");
  assert.equal(bbmp.features.length, 243);
  assert.ok(bbmp.features[0].properties.ward_name);

  const metro = JSON.parse(readFileSync(new URL("../public/data/namma-metro.geojson", import.meta.url), "utf8"));
  assert.equal(metro.type, "FeatureCollection");
  assert.equal(metro.features.filter((f) => f.geometry.type === "LineString").length, 10);
  assert.equal(metro.features.filter((f) => f.geometry.type === "Point").length, 123);
});
