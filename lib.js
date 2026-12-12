// Amer Karim Viscosity and Terminal Velocity - Stokes' drag on a sphere, the terminal speed it reaches,
// the viscosity a measured fall gives back, and how long the sphere takes to get there (no DOM)
(function (root) {
  'use strict';

  function num(v, name) {
    var n = Number(v);
    if (!isFinite(n)) throw new Error(name + ' لازم يكون رقم');
    return n;
  }

  function positive(v, name) {
    var n = num(v, name);
    if (n <= 0) throw new Error(name + ' لازم يكون أكبر من صفر');
    return n;
  }

  function notNegative(v, name) {
    var n = num(v, name);
    if (n < 0) throw new Error(name + ' مش ممكن يكون سالب');
    return n;
  }

  function sphereVolume(radius) {
    radius = positive(radius, 'نصف قطر الكرة');
    return 4 / 3 * Math.PI * radius * radius * radius;
  }

  function sphereMass(radius, density) {
    radius = positive(radius, 'نصف قطر الكرة');
    density = positive(density, 'كثافة الكرة');
    return sphereVolume(radius) * density;
  }

  function stokesDrag(viscosity, radius, speed) {
    viscosity = positive(viscosity, 'معامل اللزوجة');
    radius = positive(radius, 'نصف قطر الكرة');
    speed = notNegative(speed, 'السرعة');
    return 6 * Math.PI * viscosity * radius * speed;
  }

  function checkFalls(bodyDensity, fluidDensity) {
    bodyDensity = positive(bodyDensity, 'كثافة الكرة');
    fluidDensity = notNegative(fluidDensity, 'كثافة السائل');
    if (bodyDensity <= fluidDensity) {
      throw new Error('كثافة الكرة لازم تكون أكبر من كثافة السائل، وإلا الكرة تعوم ومفيش سرعة حدية');
    }
    return { body: bodyDensity, fluid: fluidDensity, difference: bodyDensity - fluidDensity };
  }

  function terminalVelocity(o) {
    var radius = positive(o.radius, 'نصف قطر الكرة');
    var viscosity = positive(o.viscosity, 'معامل اللزوجة');
    var g = positive(o.g === undefined ? 9.81 : o.g, 'عجلة الجذب');
    var d = checkFalls(o.bodyDensity, o.fluidDensity);
    var velocity = 2 * radius * radius * d.difference * g / (9 * viscosity);
    var volume = sphereVolume(radius);
    var weight = d.body * volume * g;
    var buoyancy = d.fluid * volume * g;
    return {
      velocity: velocity,
      drag: stokesDrag(viscosity, radius, velocity),
      weight: weight,
      buoyancy: buoyancy,
      netWeight: weight - buoyancy,
      mass: d.body * volume
    };
  }

  function viscosityFromFall(o) {
    var radius = positive(o.radius, 'نصف قطر الكرة');
    var g = positive(o.g === undefined ? 9.81 : o.g, 'عجلة الجذب');
    var velocity = positive(o.velocity, 'السرعة المقاسة');
    var d = checkFalls(o.bodyDensity, o.fluidDensity);
    return 2 * radius * radius * d.difference * g / (9 * velocity);
  }

  function reynolds(o) {
    var density = positive(o.fluidDensity, 'كثافة السائل');
    var diameter = positive(o.diameter, 'قطر الكرة');
    var viscosity = positive(o.viscosity, 'معامل اللزوجة');
    var speed = notNegative(o.velocity, 'السرعة');
    return density * speed * diameter / viscosity;
  }

  function timeConstant(o) {
    var radius = positive(o.radius, 'نصف قطر الكرة');
    var viscosity = positive(o.viscosity, 'معامل اللزوجة');
    var bodyDensity = positive(o.bodyDensity, 'كثافة الكرة');
    return 2 * bodyDensity * radius * radius / (9 * viscosity);
  }

  function speedAt(o, seconds) {
    seconds = notNegative(seconds, 'الزمن');
    var vt = terminalVelocity(o).velocity;
    var tau = timeConstant(o);
    return vt * (1 - Math.exp(-seconds / tau));
  }

  function timeToReach(o, fraction) {
    fraction = num(fraction, 'النسبة');
    if (!(fraction > 0 && fraction < 1)) throw new Error('النسبة لازم تكون بين صفر وواحد');
    var tau = timeConstant(o);
    return tau * Math.log(1 / (1 - fraction));
  }

  var api = {
    sphereVolume: sphereVolume,
    sphereMass: sphereMass,
    stokesDrag: stokesDrag,
    terminalVelocity: terminalVelocity,
    viscosityFromFall: viscosityFromFall,
    reynolds: reynolds,
    timeConstant: timeConstant,
    speedAt: speedAt,
    timeToReach: timeToReach
  };

  if (typeof module === 'object' && module.exports) module.exports = api;
  root.ViscosityTerminal = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);