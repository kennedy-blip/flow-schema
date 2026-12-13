export function createSpring({ k = 180, m = 1, c = 14, initial = 0 } = {}) {
  let pos = initial, vel = 0, target = initial;
  return {
    setTarget(value) { target = value; },
    update(dt = 1 / 60) {
      const step = Math.min(Math.max(dt, 0), 1 / 30);
      const acceleration = (-k * (pos - target) - c * vel) / m;
      vel += acceleration * step;
      pos += vel * step;
      if (Math.abs(vel) < 0.001 && Math.abs(pos - target) < 0.01) { pos = target; vel = 0; }
      return { pos, vel, isResting: vel === 0 && pos === target };
    },
    getPosition: () => pos,
    setPosition(value) { pos = value; vel = 0; }
  };
}