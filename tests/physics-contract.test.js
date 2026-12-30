import test from 'node:test'
import assert from 'node:assert/strict'

import { Drive, TICK } from '../src/drive.js'
import { lineup } from '../src/motor.js'

function createCar(id) {
  const car = new Drive()

  car.trafficEnabled = false
  car.assist = 'sport'
  car.select(id)
  car.reset()

  return car
}

test('All three cars have valid physics configurations', () => {
  assert.equal(lineup.length >= 3)

  for (let i = 0; i < lineup.length; i++) {
    const car = createCar(i)

    assert.ok(car.car.weight > 0)
    assert.ok(car.car.power > 0)
    assert.ok(car.maxRPM > 0)
    assert.equal(car.vel, 0)
  }
})

test('Physics remains stable during acceleration', () => {
  for (let i = 0; i < 3; i++) {
    const car = createCar(i)

    for (let j = 0; j < 720; j++) {
      car.tick({
        throttle: 1,
        brake: 0,
        turn: 0,
        hand: 0
      })

      assert.ok(Number.isFinite(car.vel))
      assert.ok(Number.isFinite(car.d))
      assert.ok(Number.isFinite(car.yaw))

      assert.ok(car.rpm <= car.maxRPM)
      assert.ok(car.vel >= -12.1)
    }
  }
})

test('Physics produces identical results at equivalent timesteps', () => {
  const a = createCar(0)
  const b = createCar(0)

  const input = {
    throttle: 0.8,
    brake: 0,
    turn: 0.2,
    hand: 0
  }

  for (let i = 0; i < 300; i++) {
    a.tick(input, TICK * 2)

    b.tick(input)
    b.tick(input)
  }

  assert.equal(a.vel, b.vel)
  assert.equal(a.d, b.d)
  assert.equal(a.l, b.l)
  assert.equal(a.yaw, b.yaw)
})

test('Reset restores a clean vehicle state', () => {
  const car = createCar(0)

  for (let i = 0; i < 120; i++) {
    car.tick({ throttle: 1 })
  }

  car.reset()

  assert.equal(car.vel, 0)
  assert.equal(car.sideVel, 0)
  assert.equal(car.yaw, 0)
  assert.equal(car.wrecked, false)
  assert.equal(car.d, 0)
})
