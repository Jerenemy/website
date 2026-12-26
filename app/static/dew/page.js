import { Pool } from './water.js'

const $ = (selector, from = document) => from.querySelector(selector)
// First, because it gives the window the length it scrolls through.
document.documentElement.classList.add('is-live')

const pools = new Map([...document.querySelectorAll('.water')].map(box => [box, new Pool(box)]))

// What the app says about a day (Dew/Core/Words.swift).
const weekday = ahead => new Date(Date.now() + ahead * 864e5).toLocaleDateString('en', { weekday: 'long' })
const when = (left, from = 0) => left <= 0 ? 'Thirsty' : left === 1 ? 'Tomorrow' : left <= 6 ? weekday(from + left) : `In ${left} days`

// MARK: The window. Nine days go by as it scrolls.

const hero = $('.hero'), heroPool = pools.get($('.hero__photo'))
const lines = [...document.querySelectorAll('.hero__lines p')], status = $('[data-status]'), pour = $('[data-pour]')
const EVERY = 9
let watered = false

function heroStatus(left) {
  return left <= 0 ? 'Thirsty' : left === 1 ? 'Water tomorrow' : left <= 6 ? `Water on ${weekday(left)}` : `Water in ${left} days`
}

function pass() {
  const room = Math.max(hero.offsetHeight - steadyHeight(), 1)
  const through = Math.min(Math.max(scrollY / room, 0), 1)
  if (through < 0.5) watered = false
  const gone = watered ? 0 : Math.min(through / 0.8, 1)
  if (!watered) heroPool.to(1 - gone, { seconds: 0.25 })
  const left = Math.ceil(EVERY * (1 - gone))
  status.textContent = heroStatus(left)
  const line = gone >= 1 ? 2 : watered || gone > 0.22 ? 1 : 0
  lines.forEach((p, i) => p.classList.toggle('is-on', i === line))
  pour.disabled = left > 0
}
pour.addEventListener('click', () => { watered = true; heroPool.to(1, { seconds: 2.2 }); pass() })
addEventListener('scroll', pass, { passive: true })
addEventListener('resize', pass)
pass()

// MARK: The shelf

const slider = $('[data-days]'), today = $('[data-today]')
const plants = [...document.querySelectorAll('[data-plant]')].map(button => ({
  button, name: button.dataset.plant, every: Number(button.dataset.every), first: -Number(button.dataset.ago), last: -Number(button.dataset.ago),
  pool: pools.get($('.water', button)), label: $('.plant__when', button), alt: $('img', button).alt,
}))

function names(all) {
  const shown = all.length > 3 ? all.slice(0, 2) : all, pieces = []
  shown.forEach((name, i) => {
    if (i) pieces.push(i === shown.length - 1 && all.length <= 3 ? ' and ' : ', ')
    const strong = document.createElement('b')
    strong.textContent = name
    pieces.push(strong)
  })
  if (all.length > shown.length) pieces.push(` and ${all.length - shown.length} others`)
  return pieces
}

function tend(seconds = 0.5) {
  const day = Number(slider.value)
  const lefts = plants.map(plant => {
    // Going back to before a watering takes it back.
    if (plant.last > day) plant.last = plant.first
    const left = plant.last + plant.every - day
    const parched = left <= -Math.max(2, Math.floor((plant.every + 1) / 2))
    plant.pool.to(left <= 0 ? 0 : Math.max(left / plant.every, 0.04), { dry: parched ? 1 : 0, seconds })
    plant.label.textContent = parched ? 'Very dry' : when(left, day)
    plant.button.classList.toggle('is-thirsty', left <= 0)
    plant.button.setAttribute('aria-disabled', String(left > 0))
    plant.button.setAttribute('aria-label', left <= 0 ? `Water ${plant.name}` : `${plant.name}: ${plant.label.textContent}`)
    return { name: plant.name, left }
  })
  const thirsty = lefts.filter(p => p.left <= 0).sort((a, b) => a.left - b.left).map(p => p.name)
  if (thirsty.length) today.replaceChildren(...names(thirsty), thirsty.length === 1 ? ' is thirsty.' : ' are thirsty.')
  else {
    const next = lefts.reduce((a, b) => b.left < a.left ? b : a), at = when(next.left, day)
    today.replaceChildren('Nobody’s thirsty. ', ...names([next.name]), ` is next, ${next.left >= 2 && next.left <= 6 ? `on ${at}` : at.toLowerCase()}.`)
  }
  slider.style.setProperty('--at', day / slider.max)
  slider.setAttribute('aria-valuetext', day === 0 ? 'Today' : day === 1 ? 'Tomorrow' : `In ${day} days`)
}
slider.addEventListener('input', () => tend())
for (const plant of plants) plant.button.addEventListener('click', () => {
  if (plant.button.getAttribute('aria-disabled') === 'true') return
  plant.last = Number(slider.value)
  tend(1.4)
})
slider.value = 0
tend(0)
