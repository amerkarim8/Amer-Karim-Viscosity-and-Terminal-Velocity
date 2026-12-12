import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import vm from "node:vm";
import { readFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const V = require("../lib.js");

const close = (a, b, tol = 1e-6) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} should be ${b}`);

const steelInOil = { radius: 1e-3, bodyDensity: 7800, fluidDensity: 900, viscosity: 0.5, g: 9.81 };

test("a steel ball settles at three centimetres a second in oil", () => {
  const t = V.terminalVelocity(steelInOil);
  close(t.velocity, 0.0300838, 1e-4);
  close(t.velocity * 100, 3.00838, 1e-4);
  const thin = V.terminalVelocity({ ...steelInOil, viscosity: 0.25 });
  close(thin.velocity, 2 * t.velocity, 1e-9);
});

test("at the terminal speed the drag and the buoyancy carry the whole weight", () => {
  const t = V.terminalVelocity(steelInOil);
  close(t.drag + t.buoyancy, t.weight, 1e-9);
  close(t.netWeight, t.weight - t.buoyancy, 1e-12);
  close(t.drag, V.stokesDrag(0.5, 1e-3, t.velocity), 1e-12);
});

test("the mass and the volume of the sphere", () => {
  close(V.sphereVolume(1e-3), 4.18879e-9, 1e-5);
  close(V.sphereMass(1e-3, 7800), 3.26726e-5, 1e-5);
  close(V.terminalVelocity(steelInOil).mass, 3.26726e-5, 1e-5);
});

test("a measured fall gives the viscosity back", () => {
  // the fall this sphere really makes, fed back in: the viscosity must come out exactly as it went in
  const vt = V.terminalVelocity(steelInOil).velocity;
  const eta = V.viscosityFromFall({ radius: 1e-3, bodyDensity: 7800, fluidDensity: 900, velocity: vt, g: 9.81 });
  close(eta, 0.5, 1e-9);
  const slower = V.viscosityFromFall({ radius: 1e-3, bodyDensity: 7800, fluidDensity: 900, velocity: vt / 2, g: 9.81 });
  close(slower, 1.0, 1e-9);
});

test("the Reynolds number says whether Stokes' law was allowed at all", () => {
  const t = V.terminalVelocity(steelInOil);
  const re = V.reynolds({ fluidDensity: 900, diameter: 2e-3, viscosity: 0.5, velocity: t.velocity });
  close(re, 0.1083, 1e-3);
  assert.ok(re < 1);
});

test("the sphere closes in on the terminal speed with a fixed time constant", () => {
  const tau = V.timeConstant(steelInOil);
  close(tau, 0.0034667, 1e-4);
  const vt = V.terminalVelocity(steelInOil).velocity;
  close(V.speedAt(steelInOil, tau), vt * (1 - Math.exp(-1)), 1e-12);
  close(V.speedAt(steelInOil, 10 * tau) / vt, 1 - Math.exp(-10), 1e-12);
  close(V.timeToReach(steelInOil, 0.95), tau * Math.log(20), 1e-12);
  assert.ok(V.speedAt(steelInOil, 0) === 0);
});

test("what it refuses", () => {
  assert.throws(() => V.terminalVelocity({ ...steelInOil, bodyDensity: 900 }), /تعوم/);
  assert.throws(() => V.terminalVelocity({ ...steelInOil, bodyDensity: 800, fluidDensity: 900 }), /تعوم/);
  assert.throws(() => V.terminalVelocity({ ...steelInOil, viscosity: 0 }), /أكبر من صفر/);
  assert.throws(() => V.terminalVelocity({ ...steelInOil, radius: "abc" }), /لازم يكون رقم/);
  assert.throws(() => V.viscosityFromFall({ ...steelInOil, velocity: 0 }), /أكبر من صفر/);
  assert.throws(() => V.timeToReach(steelInOil, 1), /بين صفر وواحد/);
  assert.throws(() => V.speedAt(steelInOil, -1), /سالب/);
});

test("the file defines the global for a bare page with no module", () => {
  const code = readFileSync(new URL("../lib.js", import.meta.url), "utf8");
  const box = { Math: Math };
  box.globalThis = box;
  vm.createContext(box);
  vm.runInContext(code, box);
  assert.equal(typeof box.ViscosityTerminal.terminalVelocity, "function");
  close(box.ViscosityTerminal.terminalVelocity(steelInOil).velocity, 0.0300838, 1e-4);
});