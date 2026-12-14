// Carte de démonstration : noms, descriptions et prix sont des exemples à remplacer.
export const MENU = {
  pizza: {
    label: 'Pizzas',
    tag: 'Au feu de bois, pâte maison',
    items: [
      { name: 'Margherita', desc: 'Sauce tomate, mozzarella, basilic frais, huile d’olive', price: 16 },
      { name: 'Regina', desc: 'Tomate, mozzarella, jambon, champignons de Paris', price: 19 },
      { name: 'Diavola', desc: 'Tomate, mozzarella, salami piquant, piment, olives', price: 20 },
      { name: 'Quatre Fromages', desc: 'Mozzarella, gorgonzola, parmesan, chèvre', price: 21 },
      { name: 'Calzone', desc: 'Chausson garni jambon, champignons, œuf, mozzarella', price: 21 },
      { name: 'La Jazz', desc: 'Spéciale maison : viande kebab, oignons rouges, sauce blanche', price: 23, star: true },
      { name: 'Végétarienne', desc: 'Poivrons grillés, aubergines, courgettes, artichauts', price: 19 },
      { name: 'Montreux', desc: 'Crème, lardons, oignons, reblochon, pommes de terre', price: 22 },
    ],
  },
  kebab: {
    label: 'Kebabs',
    tag: 'Broche tournante, pain du jour',
    items: [
      { name: 'Kebab pita', desc: 'Viande grillée, crudités, sauce au choix', price: 12 },
      { name: 'Dürüm', desc: 'Galette roulée, viande, salade, tomates, oignons', price: 13 },
      { name: 'Kebab assiette', desc: 'Viande, frites maison, salade, deux sauces', price: 19, star: true },
      { name: 'Kebab XXL', desc: 'Double viande, fromage fondu, frites dans le pain', price: 15 },
      { name: 'Falafel', desc: 'Boulettes de pois chiches, houmous, crudités', price: 12 },
    ],
  },
  tacos: {
    label: 'Tacos',
    tag: 'Grillés, sauce fromagère maison',
    items: [
      { name: 'Tacos M', desc: '1 viande au choix, frites, sauce fromagère', price: 12 },
      { name: 'Tacos L', desc: '2 viandes au choix, frites, sauce fromagère', price: 15, star: true },
      { name: 'Tacos XL', desc: '3 viandes au choix, frites, double fromage', price: 18 },
      { name: 'Menu Tacos', desc: 'Tacos M, frites et boisson 33 cl', price: 16 },
    ],
    extras: {
      Viandes: ['Poulet', 'Kebab', 'Cordon bleu', 'Viande hachée', 'Nuggets', 'Merguez'],
      Sauces: ['Fromagère', 'Algérienne', 'Samouraï', 'Blanche', 'Harissa', 'Biggy'],
    },
  },
  drinks: {
    label: 'Boissons & desserts',
    tag: 'Canettes 33 cl bien fraîches',
    items: [
      { name: 'Coca-Cola · Zero · Cherry', desc: 'Canette 33 cl', price: 3.5 },
      { name: 'Fanta · Oasis Tropical', desc: 'Canette 33 cl', price: 3.5 },
      { name: 'Ice Tea pêche', desc: 'Canette 33 cl', price: 3.5 },
      { name: 'Eau minérale 50 cl', desc: 'Plate ou gazeuse', price: 3 },
      { name: 'Tiramisu maison', desc: 'Mascarpone, café, cacao', price: 7, star: true },
      { name: 'Fondant au chocolat', desc: 'Cœur coulant, servi tiède', price: 7 },
    ],
  },
};

export const ORDER = ['pizza', 'kebab', 'tacos', 'drinks'];
