# Amer Karim — Viscosity and Terminal Velocity

The viscosity part of the Thanawiya physics course as a working page: Stokes' drag on a sphere falling in a
liquid, the terminal speed it settles at, the viscosity a measured fall gives back, the Reynolds number that
says whether the law was allowed at all, and how quickly the sphere gets to that speed.

Live page: <https://amerkarim8.github.io/Amer-Karim-Viscosity-and-Terminal-Velocity/>

Every number on the page comes from `lib.js`, the same file the test suite runs, so the page and the tests
cannot drift apart.

## What it does

- **The terminal speed**: v = 2r²(ρ_body − ρ_fluid)g / 9η, with the weight, the upthrust and the drag shown
  next to it, so the balance that defines the terminal speed is visible: drag + upthrust = weight.
- **The viscosity from a measured fall**, which is the experiment itself: the same equation rearranged for η.
- **Stokes' drag** on its own, 6πηrv, and the mass and volume of the sphere the numbers come from.
- **The Reynolds number** ρvd/η with a verdict in words: below 1 the flow is laminar and Stokes' law holds,
  up to 1000 the answer is approximate, above that the law does not apply.
- **How the sphere gets there**: τ = 2ρ_body r²/9η, the speed at any time v(t) = v_terminal(1 − e^(−t/τ)),
  and the time to reach 95 per cent of it.
- Refusals: a body no denser than the liquid (it floats and has no terminal falling speed, so the page says so
  instead of printing a negative speed), a zero viscosity or radius, a fraction outside 0 to 1, a negative
  time, and text that is not a number.

## The worked case on the page

A steel ball of 1 mm radius (7800 kg/m³) in oil of 900 kg/m³ and 0.5 Pa·s settles at 3.0084 cm/s, where the
drag plus the upthrust carry its whole 3.27 × 10⁻⁴ N weight. Its Reynolds number there is 0.108, which is
inside the range where Stokes' law is the right law to use.

## What it does not do

One sphere, one liquid, steady flow. No added-mass or Basset history terms, no wall or end effects in the
tube, no non-Newtonian liquids, and no temperature dependence of η. The page says when the Reynolds number
has taken it outside its own range rather than pretending otherwise.

## Why the numbers can be trusted

`lib.js` holds the maths and is loaded by both the page and the suite. The suite checks the 3.0084 cm/s
terminal speed and that halving the viscosity doubles it, the force balance to nine figures, the mass and
volume, the viscosity recovered from the sphere's own fall (0.5 Pa·s in, 0.5 Pa·s out) and doubled when the
fall is halved, the Reynolds number and its verdict, the time constant, the exponential approach at τ and at
10τ, the 95 per cent time, every refusal, and that the file defines its global in a bare context with no
module.

```
npm test
```

## Files

- `lib.js` — the maths, no DOM, works in the page and in Node.
- `index.html` — the page, four sections, Arabic labels, Latin numbers isolated left to right.
- `test/viscosity.test.mjs` — the suite.
- `.github/workflows/ci.yml` — runs the suite on Node 18, 20 and 22 and checks the page still loads `lib.js`.

MIT licensed.