// Interfaces vs type aliases, modelled on a hostel mess menu.
// Both describe the shape of data. The differences show up when you extend, merge or compute types.

// An interface describes an object shape and can be extended with `extends`.
interface MenuItem {
  name: string;
  calories: number;
  vegetarian: boolean;
}

interface PricedItem extends MenuItem {
  price: number;
}

// A type alias can name any type: objects, unions, tuples, function types.
type MealSlot = 'breakfast' | 'lunch' | 'dinner'; // an interface cannot do this
type Coupon = [code: string, discount: number];
type PriceFormatter = (amount: number) => string;

// Intersection types combine shapes, the alias-world version of `extends`.
type DayMenu = { day: string } & Record<MealSlot, PricedItem[]>;

// Declaration merging: two interfaces with the same name become one.
// Useful for augmenting library types. Type aliases refuse duplicates.
interface MessConfig {
  hostelName: string;
}
interface MessConfig {
  closesAt: string;
}

const config: MessConfig = { hostelName: 'Block C', closesAt: '21:30' }; // needs both fields

const formatRupees: PriceFormatter = (amount) => `Rs ${amount.toFixed(2)}`;

const monday: DayMenu = {
  day: 'Monday',
  breakfast: [{ name: 'Idli with sambar', calories: 320, vegetarian: true, price: 25 }],
  lunch: [
    { name: 'Rajma rice', calories: 540, vegetarian: true, price: 60 },
    { name: 'Egg curry meal', calories: 610, vegetarian: false, price: 70 },
  ],
  dinner: [{ name: 'Chapati and dal', calories: 480, vegetarian: true, price: 55 }],
};

function slotTotal(menu: DayMenu, slot: MealSlot): number {
  return menu[slot].reduce((sum, item) => sum + item.price, 0);
}

function applyCoupon(total: number, coupon: Coupon): number {
  const [, discount] = coupon;
  return total - total * (discount / 100);
}

console.log(config);
console.log('Lunch items:', monday.lunch.map((i) => i.name));
console.log('Lunch total:', formatRupees(slotTotal(monday, 'lunch')));
console.log('After MESS10:', formatRupees(applyCoupon(slotTotal(monday, 'lunch'), ['MESS10', 10])));

// A class can implement an interface, which makes the contract explicit.
interface Printable {
  print(): string;
}
class Receipt implements Printable {
  constructor(private readonly lines: string[]) {}
  print(): string {
    return this.lines.join(' | ');
  }
}
console.log(new Receipt(['Rajma rice', 'Chapati and dal']).print());

// Rule of thumb used by many teams: use `interface` for object shapes that others may extend,
// use `type` for unions, tuples, mapped types and anything computed.
// Gotcha: `interface A extends B` reports conflicts clearly; intersections silently produce `never`
// for properties whose types cannot overlap.

/*
Expected output:
{ hostelName: 'Block C', closesAt: '21:30' }
Lunch items: [ 'Rajma rice', 'Egg curry meal' ]
Lunch total: Rs 130.00
After MESS10: Rs 117.00
Rajma rice | Chapati and dal
*/

export {};
