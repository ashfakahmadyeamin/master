// Menu data extracted from the blueprint. Prices are the most recent board
// values; confirm before launch. Structured here so Menu page + cards can
// map over it without hardcoding in JSX.
export type MenuItem = {
  name: string;
  nameUk?: string;
  price: string;
  description?: string;
};

export type MenuCategory = {
  id: string;
  label: string;
  items: MenuItem[];
};

export const MENU: MenuCategory[] = [
  {
    id: "soups",
    label: "Soups",
    items: [
      { name: "Borshcht", nameUk: "Борщ", price: "$6", description: "Beet soup" },
      { name: "Soup of the Day", price: "$5" },
    ],
  },
  {
    id: "varenyky",
    label: "Varenyky (Dumplings)",
    items: [
      { name: "Potato & Cheese", nameUk: "Вареники з картоплею та сиром", price: "6/$10 · 12/$18" },
      { name: "Potato", nameUk: "Вареники з картоплею", price: "6/$8 · 12/$16" },
      { name: "Meat", nameUk: "Вареники з м'ясом", price: "6/$15 · 12/$28" },
    ],
  },
  {
    id: "mains",
    label: "Mains",
    items: [
      { name: "Stuffed Cabbage (Holubtsi)", nameUk: "Голубці", price: "$8" },
      { name: "Potato Pancakes (Deruny)", nameUk: "Деруни", price: "$16" },
      { name: "Banosh with Bacon", nameUk: "Банош", price: "$12" },
      { name: "Blintzes with Meat (Mlyntsi)", nameUk: "Млинці з м'ясом", price: "$8" },
      { name: "Sauerkraut & Sausage (Kovbaska)", nameUk: "Ковбаса", price: "$12" },
      { name: "Plov with Salad", nameUk: "Плов", price: "$10" },
      { name: "Stuffed Peppers with Vegetables", price: "$10" },
    ],
  },
  {
    id: "combo",
    label: "Combo Plate — $18",
    items: [
      { name: "Choice of Roasted or Mashed Potato", price: "" },
      { name: "Choice of Ribs or Chicken Gulash", price: "" },
      { name: "Beet Salad or Sauerkraut", price: "" },
      { name: "Add-ons: Bread $1 · Jam $1 · Sour Cream $1", price: "" },
    ],
  },
  {
    id: "desserts",
    label: "Desserts",
    items: [
      { name: "Blintzes / Nalysnyky", nameUk: "Налисники", price: "$5" },
      { name: "Assortment of Cakes", price: "$4" },
      { name: "Donuts", price: "$3" },
      { name: "Poppy Cake (Makivnyk)", nameUk: "Маківник", price: "$3" },
      { name: "Ice Cream", price: "$5" },
    ],
  },
  {
    id: "drinks",
    label: "Drinks",
    items: [
      { name: "Water", price: "$2" },
      { name: "Compote", nameUk: "Компот", price: "$3" },
      { name: "Coffee", price: "$4" },
      { name: "Tea", price: "$2" },
      { name: "Iced Coffee", price: "$5" },
      { name: "Snapple", price: "$4" },
      { name: "Soda", price: "$3" },
    ],
  },
];
