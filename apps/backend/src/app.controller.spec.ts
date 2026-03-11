import { AppController } from './app.controller'

describe('AppController (unit)', () => {
  it('health returns ok', () => {
    const ctrl = new AppController()
    expect(ctrl.health()).toEqual({ ok: true })
  })

  it('version returns version', () => {
    const ctrl = new AppController()
    expect(ctrl.version()).toEqual({ version: '0.0.1' })
  })
})
