// ORVELUNE · Золотое затмение. Only decode the current scene and the shared bank.
// Offsets in seconds from the gapless export of effects.mp3.
const Steel = (() => {
  const cues = {
    click: [0.34, 0.156],
    tick: [0.836, 0.15],
    select: [1.326, 0.18],
    back: [1.846, 0.226],
    confirm: [2.412, 0.42],
    locked: [3.172, 0.255],
    card: [3.767, 0.315],
    coin: [4.422, 0.89],
    packCharge: [5.652, 1.182],
    packPop: [7.174, 1.91],
    swing1: [9.424, 0.397],
    swing2: [10.161, 0.36],
    hit1: [10.861, 0.468],
    hit2: [11.669, 0.464],
    hit3: [12.473, 0.456],
    crit: [13.269, 1.384],
    block1: [14.993, 0.68],
    block2: [16.013, 0.762],
    boss: [17.115, 1.485],
    fire: [18.94, 1.438],
    water: [20.718, 1.292],
    nature: [22.35, 1.031],
    light: [23.721, 1.97],
    dark: [26.031, 1.637],
    heal: [28.008, 2.59],
    ult: [30.938, 2.016],
    win: [33.294, 4.49],
    lose: [38.124, 4.97],
  }
  const variants = { swing: 2, block: 2, hit: 3 },
    seq = {}
  const clips = new Map(),
    voices = new Map(),
    epochs = { uiSounds: 0, battleSounds: 0, packSounds: 0 }
  let ctx,
    bus,
    effects,
    master,
    unlocked = false,
    hidden = false,
    raid = false
  let music = null,
    wanted = '',
    version = 0,
    duck = 1,
    hold = 0,
    lastUi = -Infinity
  const allowed = (group) => state.settings.soundEnabled !== false && !!state.settings[group]
  const fraction = (v, f) => Math.max(0, Math.min(1, Number.isFinite(v) ? v / 100 : f))
  const levels = () => [
    fraction(state.settings.musicVolume, 0.48),
    fraction(state.settings.effectsVolume, 0.76),
  ]
  const silent = () => document.hidden || hidden
  function load(id) {
    if (!clips.has(id))
      clips.set(
        id,
        fetch('audio/lune/' + id + '.mp3')
          .then((r) => {
            if (!r.ok) throw Error('Missing audio: ' + id)
            return r.arrayBuffer()
          })
          .then((data) => ctx.decodeAudioData(data))
          .catch(() => {
            clips.delete(id)
            return null
          }),
      )
    return clips.get(id)
  }
  function init() {
    const Audio = window.AudioContext || window.webkitAudioContext
    if (!Audio || silent()) return false
    try {
      if (!ctx) {
        ctx = new Audio()
        bus = ctx.createGain()
        effects = ctx.createGain()
        master = ctx.createDynamicsCompressor()
        master.threshold.value = -5
        master.knee.value = 3
        master.ratio.value = 8
        master.attack.value = 0.003
        master.release.value = 0.15
        bus.connect(master)
        effects.connect(master)
        master.connect(ctx.destination)
        bus.gain.value = 0
        effects.gain.value = levels()[1]
      }
      if (ctx.state !== 'running') ctx.resume().catch(() => {})
      return true
    } catch {
      return false
    }
  }
  function scene() {
    if (raid) return 'duel'
    if (battle) return battle.finished ? '' : 'duel'
    if (state.activeTab === 'battle') {
      if (state.battleTab === 'tower') return 'tower'
      if (state.battleTab === 'arena' || state.battleTab === 'ranks') return 'arena'
    }
    return 'main'
  }
  function volume() {
    if (!ctx) return
    const [m, f] = levels()
    const paused = battle && battlePaused && !battle.finished
    bus.gain.setTargetAtTime(allowed('music') && !paused ? m * duck : 0, ctx.currentTime, 0.045)
    effects.gain.setTargetAtTime(state.settings.soundEnabled === false ? 0 : f, ctx.currentTime, 0.02)
  }
  function quiet(factor, ms) {
    clearTimeout(hold)
    duck = factor
    volume()
    hold = setTimeout(() => {
      duck = 1
      volume()
    }, ms)
  }
  function fade(time) {
    if (!music) return
    const { source, g } = music,
      t = ctx.currentTime,
      level = g.gain.value
    music = null
    g.gain.cancelScheduledValues(t)
    g.gain.setValueAtTime(level, t)
    g.gain.linearRampToValueAtTime(0, t + time)
    source.stop(t + time + 0.01)
  }
  async function sync() {
    if (!unlocked || silent()) return
    const id = allowed('music') && levels()[0] > 0 ? scene() : ''
    volume()
    if (wanted === id) return
    wanted = id
    const token = ++version
    if (!id) {
      fade(0.1)
      return
    }
    try {
      const buf = await load(id)
      if (token !== version) {
        if (id !== wanted) clips.delete(id)
        return
      }
      if (!buf) {
        wanted = ''
        fade(0.15)
        return
      }
      const source = ctx.createBufferSource(),
        g = ctx.createGain(),
        now = ctx.currentTime
      source.buffer = buf
      source.loop = true
      source.connect(g)
      g.connect(bus)
      source.onended = () => {
        source.disconnect()
        g.disconnect()
      }
      fade(0.42)
      g.gain.setValueAtTime(0, now)
      g.gain.linearRampToValueAtTime(1, now + 0.36)
      source.start(now)
      music = { source, g, id }
      for (const k of clips.keys()) if (k !== id && k !== 'effects') clips.delete(k)
    } catch {
      if (token === version) {
        wanted = ''
        fade(0.1)
      }
    }
  }
  function activate() {
    if (silent() || (!allowed('music') && !Object.keys(epochs).some(allowed))) return
    if (!init()) return
    unlocked = true
    if (levels()[1] && Object.keys(epochs).some(allowed)) load('effects')
    sync()
  }
  function stop(group = 'battleSounds') {
    epochs[group]++
    for (const [voice, channel] of voices)
      if (channel === group) {
        try {
          voice.stop()
        } catch {}
        voices.delete(voice)
      }
    if (group === 'battleSounds') {
      clearTimeout(hold)
      duck = 1
      volume()
    }
  }
  function stopAll() {
    for (const k of Object.keys(epochs)) stop(k)
  }
  async function emit(group, id, delay = 0, rate = 1, gain = 1) {
    if (!unlocked || silent() || !allowed(group) || !levels()[1]) return
    if (variants[id]) {
      seq[id] = ((seq[id] || 0) % variants[id]) + 1
      id += seq[id]
    }
    const cue = cues[id]
    if (!cue) return
    try {
      const token = epochs[group],
        time = ctx.currentTime + delay,
        buf = await load('effects')
      if (
        !buf ||
        token !== epochs[group] ||
        !allowed(group) ||
        silent() ||
        !levels()[1] ||
        ctx.currentTime - time > 0.32
      )
        return
      if (voices.size >= 7) {
        const first = voices.keys().next().value
        first.stop()
        voices.delete(first)
      }
      const src = ctx.createBufferSource(),
        g = ctx.createGain()
      src.buffer = buf
      src.playbackRate.value = rate
      g.gain.value = gain
      src.connect(g)
      g.connect(effects)
      voices.set(src, group)
      src.onended = () => {
        voices.delete(src)
        src.disconnect()
        g.disconnect()
      }
      src.start(Math.max(time, ctx.currentTime), cue[0], cue[1])
      if (group === 'battleSounds') {
        if (id === 'win' || id === 'lose') quiet(0.12, 3450)
        else if (duck > 0.2) quiet(0.64, 390)
      }
    } catch {}
  }
  const play = (id, delay, rate, gain) => emit('battleSounds', id, delay, rate, gain)
  function ui(id) {
    if (['click', 'card', 'select', 'back', 'confirm'].includes(id)) {
      const now = Date.now()
      if (now - lastUi < 52) return
      lastUi = now
    }
    return emit('uiSounds', id)
  }
  function round(b, hits) {
    if (!hits.length || !allowed('battleSounds')) return
    const h = hits.reduce((a, t) => (a.amount >= t.amount ? a : t))
    const kind = hits.some((t) => t.details?.ult)
      ? 'ult'
      : hits.some((t) => t.crit)
        ? 'crit'
        : hits.some((t) => t.d.blockedNow > 0)
          ? 'block'
          : b.cfg.td?.isBoss && b.round % 3 === 0
            ? 'boss'
            : b.round % 2 === 0 && cues[h.a.element]
              ? h.a.element
              : 'hit'
    if (['hit', 'block', 'crit'].includes(kind)) play('swing', 0, 1, 0.46)
    play(kind, 0.09 / state.battleSpeed)
    if (state.battleSpeed === 1 && b.round % 3 === 0 && hits.some(({ d }) => d.hp - d.from + d.lostNow > 0))
      play('heal', 0.25, 1, 0.36)
  }
  function change(key) {
    if (state.settings.soundEnabled === false || !levels()[1]) stopAll()
    else if (key in epochs && !allowed(key)) stop(key)
    activate()
    sync()
  }
  function suspend() {
    if (!ctx) return
    stopAll()
    ctx.suspend().catch(() => {})
  }
  function resume() {
    if (unlocked && !silent()) activate()
  }
  for (const type of ['pointerup', 'keydown', 'click'])
    document.addEventListener(type, activate, { capture: true, passive: true })
  document.addEventListener(
    'click',
    (e) => {
      const btn = e.target.closest?.('button,.bt-shelf-item,.bt-prep-slot')
      if (!btn || btn.disabled || btn.closest('.soundOptions')) return
      ui(
        btn.matches('.nav-btn,.sub-tab-btn')
          ? 'select'
          : btn.matches('.bt-prep-actions .btn,[aria-label="Закрыть"],[aria-label="Назад"]')
            ? 'back'
            : btn.matches('.ecSelect,.ecFaces,.ecUnit,.bt-shelf-item,.bt-prep-slot')
              ? 'card'
              : btn.matches('#ecReady,.btn-challenge')
                ? 'confirm'
                : 'click',
      )
    },
    true,
  )
  document.addEventListener('visibilitychange', () => (document.hidden ? suspend() : resume()))
  window.addEventListener('pagehide', () => {
    hidden = true
    suspend()
  })
  window.addEventListener('pageshow', () => {
    hidden = false
    resume()
  })
  return {
    play,
    ui,
    round,
    pack: (id) => emit('packSounds', id),
    sync,
    activate,
    volume,
    change,
    stop,
    stopAll,
    raid(value) {
      raid = value
      sync()
    },
    get track() {
      return music?.id || ''
    },
  }
})()
