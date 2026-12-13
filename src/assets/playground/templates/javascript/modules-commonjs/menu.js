// menu.js - owns the data. Only what is placed on module.exports is visible to other files.
console.log('[menu.js] loading (this line prints once, even if required many times)');

const { title } = require('./utils/format');

const weeklyMenu = [
  { day: 'Mon', dishes: ['Poha', 'Dal rice', 'Aloo gobi'], veg: true },
  { day: 'Tue', dishes: ['Idli', 'Rajma chawal'], veg: true },
  { day: 'Wed', dishes: ['Paratha', 'Egg curry', 'Rice'], veg: false },
  { day: 'Thu', dishes: ['Upma', 'Sambar rice', 'Curd'], veg: true },
];

function dishesFor(day) {
  const entry = weeklyMenu.find((d) => d.day === day);
  return entry ? entry.dishes : [];
}

function vegetarianOnly(day) {
  const entry = weeklyMenu.find((d) => d.day === day);
  return Boolean(entry && entry.veg);
}

// A private helper: not exported, so nobody else can call it
function secretRecipe() { return title('never leaks out'); }
void secretRecipe;

module.exports = { weeklyMenu, dishesFor, vegetarianOnly };
