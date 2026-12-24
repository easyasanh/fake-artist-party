export const CATEGORIES = [
  { id: 'all', icon: '🎨', en: 'All Categories', fr: 'Toutes les catégories' },
  { id: 'animals', icon: '🐾', en: 'Animals', fr: 'Animaux' },
  { id: 'food', icon: '🍕', en: 'Food & Drink', fr: 'Nourriture & Boissons' },
  { id: 'objects', icon: '🎸', en: 'Everyday Objects', fr: 'Objets du quotidien' },
  { id: 'nature', icon: '🌋', en: 'Places & Nature', fr: 'Lieux & Nature' },
  { id: 'fun', icon: '🚀', en: 'Actions & Fun', fr: 'Actions & Fun' },
];

export const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));

// 210 simple, fun, easily drawable prompts in natural British English and idiomatic French
export const PROMPTS = [
  // Animals (42)
  { id: 'ani-01', category: 'animals', en: 'Penguin', fr: 'Pingouin' },
  { id: 'ani-02', category: 'animals', en: 'Octopus', fr: 'Pieuvre' },
  { id: 'ani-03', category: 'animals', en: 'Giraffe', fr: 'Girafe' },
  { id: 'ani-04', category: 'animals', en: 'Beaver', fr: 'Castor' },
  { id: 'ani-05', category: 'animals', en: 'Elephant', fr: 'Éléphant' },
  { id: 'ani-06', category: 'animals', en: 'Flamingo', fr: 'Flamant rose' },
  { id: 'ani-07', category: 'animals', en: 'Shark', fr: 'Requin' },
  { id: 'ani-08', category: 'animals', en: 'Turtle', fr: 'Tortue' },
  { id: 'ani-09', category: 'animals', en: 'Butterfly', fr: 'Papillon' },
  { id: 'ani-10', category: 'animals', en: 'Snail', fr: 'Escargot' },
  { id: 'ani-11', category: 'animals', en: 'Kangaroo', fr: 'Kangourou' },
  { id: 'ani-12', category: 'animals', en: 'Owl', fr: 'Hibou' },
  { id: 'ani-13', category: 'animals', en: 'Crab', fr: 'Crabe' },
  { id: 'ani-14', category: 'animals', en: 'Whale', fr: 'Baleine' },
  { id: 'ani-15', category: 'animals', en: 'Cat', fr: 'Chat' },
  { id: 'ani-16', category: 'animals', en: 'Dog', fr: 'Chien' },
  { id: 'ani-17', category: 'animals', en: 'Rabbit', fr: 'Lapin' },
  { id: 'ani-18', category: 'animals', en: 'Spider', fr: 'Araignée' },
  { id: 'ani-19', category: 'animals', en: 'Crocodile', fr: 'Crocodile' },
  { id: 'ani-20', category: 'animals', en: 'Camel', fr: 'Chameau' },
  { id: 'ani-21', category: 'animals', en: 'Jellyfish', fr: 'Méduse' },
  { id: 'ani-22', category: 'animals', en: 'Peacock', fr: 'Paon' },
  { id: 'ani-23', category: 'animals', en: 'Hedgehog', fr: 'Hérisson' },
  { id: 'ani-24', category: 'animals', en: 'Moose', fr: 'Orignal' },
  { id: 'ani-25', category: 'animals', en: 'Bee', fr: 'Abeille' },
  { id: 'ani-26', category: 'animals', en: 'Dolphin', fr: 'Dauphin' },
  { id: 'ani-27', category: 'animals', en: 'Panda', fr: 'Panda' },
  { id: 'ani-28', category: 'animals', en: 'Koala', fr: 'Koala' },
  { id: 'ani-29', category: 'animals', en: 'Fox', fr: 'Renard' },
  { id: 'ani-30', category: 'animals', en: 'Badger', fr: 'Blaireau' },
  { id: 'ani-31', category: 'animals', en: 'Swan', fr: 'Cygne' },
  { id: 'ani-32', category: 'animals', en: 'Parrot', fr: 'Perroquet' },
  { id: 'ani-33', category: 'animals', en: 'Bat', fr: 'Chauve-souris' },
  { id: 'ani-34', category: 'animals', en: 'Frog', fr: 'Grenouille' },
  { id: 'ani-35', category: 'animals', en: 'Lobster', fr: 'Homard' },
  { id: 'ani-36', category: 'animals', en: 'Seahorse', fr: 'Hippocampe' },
  { id: 'ani-37', category: 'animals', en: 'Zebra', fr: 'Zèbre' },
  { id: 'ani-38', category: 'animals', en: 'Lion', fr: 'Lion' },
  { id: 'ani-39', category: 'animals', en: 'Monkey', fr: 'Singe' },
  { id: 'ani-40', category: 'animals', en: 'Squirrel', fr: 'Écureuil' },
  { id: 'ani-41', category: 'animals', en: 'Starfish', fr: 'Étoile de mer' },
  { id: 'ani-42', category: 'animals', en: 'Walrus', fr: 'Morse' },

  // Food & Drink (42)
  { id: 'food-01', category: 'food', en: 'Pizza', fr: 'Pizza' },
  { id: 'food-02', category: 'food', en: 'Poutine', fr: 'Poutine' },
  { id: 'food-03', category: 'food', en: 'Croissant', fr: 'Croissant' },
  { id: 'food-04', category: 'food', en: 'Ice Cream Cone', fr: 'Cornet de crème glacée' },
  { id: 'food-05', category: 'food', en: 'Hamburger', fr: 'Hamburger' },
  { id: 'food-06', category: 'food', en: 'Hot Dog', fr: 'Hot-dog' },
  { id: 'food-07', category: 'food', en: 'Sushi', fr: 'Sushi' },
  { id: 'food-08', category: 'food', en: 'Watermelon', fr: 'Pastèque' },
  { id: 'food-09', category: 'food', en: 'Pineapple', fr: 'Ananas' },
  { id: 'food-10', category: 'food', en: 'Doughnut', fr: 'Beigne' },
  { id: 'food-11', category: 'food', en: 'Birthday Cake', fr: "Gâteau d'anniversaire" },
  { id: 'food-12', category: 'food', en: 'Baguette', fr: 'Baguette' },
  { id: 'food-13', category: 'food', en: 'Taco', fr: 'Taco' },
  { id: 'food-14', category: 'food', en: 'Chips', fr: 'Frites' },
  { id: 'food-15', category: 'food', en: 'Popcorn', fr: 'Maïs soufflé' },
  { id: 'food-16', category: 'food', en: 'Coffee Cup', fr: 'Tasse de café' },
  { id: 'food-17', category: 'food', en: 'Banana', fr: 'Banane' },
  { id: 'food-18', category: 'food', en: 'Strawberry', fr: 'Fraise' },
  { id: 'food-19', category: 'food', en: 'Cheese Wedge', fr: 'Morceau de fromage' },
  { id: 'food-20', category: 'food', en: 'Lollipop', fr: 'Sucette' },
  { id: 'food-21', category: 'food', en: 'Pancakes', fr: 'Crêpes' },
  { id: 'food-22', category: 'food', en: 'Pretzel', fr: 'Bretzel' },
  { id: 'food-23', category: 'food', en: 'Fried Egg', fr: 'Œuf au plat' },
  { id: 'food-24', category: 'food', en: 'Wine Glass', fr: 'Verre de vin' },
  { id: 'food-25', category: 'food', en: 'Cupcake', fr: 'Cupcake' },
  { id: 'food-26', category: 'food', en: 'Biscuit', fr: 'Biscuit' },
  { id: 'food-27', category: 'food', en: 'Teacup', fr: 'Tasse de thé' },
  { id: 'food-28', category: 'food', en: 'Sandwich', fr: 'Sandwich' },
  { id: 'food-29', category: 'food', en: 'Apple', fr: 'Pomme' },
  { id: 'food-30', category: 'food', en: 'Avocado', fr: 'Avocat' },
  { id: 'food-31', category: 'food', en: 'Broccoli', fr: 'Brocoli' },
  { id: 'food-32', category: 'food', en: 'Carrot', fr: 'Carotte' },
  { id: 'food-33', category: 'food', en: 'Grapes', fr: 'Raisin' },
  { id: 'food-34', category: 'food', en: 'Cherry', fr: 'Cerise' },
  { id: 'food-35', category: 'food', en: 'Lemon', fr: 'Citron' },
  { id: 'food-36', category: 'food', en: 'Waffle', fr: 'Gaufre' },
  { id: 'food-37', category: 'food', en: 'Spaghetti', fr: 'Spaghetti' },
  { id: 'food-38', category: 'food', en: 'Chocolate Bar', fr: 'Tablette de chocolat' },
  { id: 'food-39', category: 'food', en: 'Candyfloss', fr: 'Barbe à papa' },
  { id: 'food-40', category: 'food', en: 'Sausage', fr: 'Saucisse' },
  { id: 'food-41', category: 'food', en: 'Milkshake', fr: 'Milkshake' },
  { id: 'food-42', category: 'food', en: 'Pie', fr: 'Tarte' },

  // Everyday Objects (42)
  { id: 'obj-01', category: 'objects', en: 'Umbrella', fr: 'Parapluie' },
  { id: 'obj-02', category: 'objects', en: 'Guitar', fr: 'Guitare' },
  { id: 'obj-03', category: 'objects', en: 'Bicycle', fr: 'Vélo' },
  { id: 'obj-04', category: 'objects', en: 'Toothbrush', fr: 'Brosse à dents' },
  { id: 'obj-05', category: 'objects', en: 'Glasses', fr: 'Lunettes' },
  { id: 'obj-06', category: 'objects', en: 'Scissors', fr: 'Ciseaux' },
  { id: 'obj-07', category: 'objects', en: 'Light Bulb', fr: 'Ampoule' },
  { id: 'obj-08', category: 'objects', en: 'Headphones', fr: 'Casque audio' },
  { id: 'obj-09', category: 'objects', en: 'Camera', fr: 'Appareil photo' },
  { id: 'obj-10', category: 'objects', en: 'Alarm Clock', fr: 'Réveil' },
  { id: 'obj-11', category: 'objects', en: 'Key', fr: 'Clé' },
  { id: 'obj-12', category: 'objects', en: 'Backpack', fr: 'Sac à dos' },
  { id: 'obj-13', category: 'objects', en: 'Hammer', fr: 'Marteau' },
  { id: 'obj-14', category: 'objects', en: 'Ladder', fr: 'Échelle' },
  { id: 'obj-15', category: 'objects', en: 'Anchor', fr: 'Ancre' },
  { id: 'obj-16', category: 'objects', en: 'Crown', fr: 'Couronne' },
  { id: 'obj-17', category: 'objects', en: 'Candle', fr: 'Bougie' },
  { id: 'obj-18', category: 'objects', en: 'Teapot', fr: 'Théière' },
  { id: 'obj-19', category: 'objects', en: 'Telescope', fr: 'Télescope' },
  { id: 'obj-20', category: 'objects', en: 'Hourglass', fr: 'Sablier' },
  { id: 'obj-21', category: 'objects', en: 'Torch', fr: 'Lampe de poche' },
  { id: 'obj-22', category: 'objects', en: 'Envelope', fr: 'Enveloppe' },
  { id: 'obj-23', category: 'objects', en: 'Shopping Trolley', fr: 'Chariot de courses' },
  { id: 'obj-24', category: 'objects', en: 'Broom', fr: 'Balai' },
  { id: 'obj-25', category: 'objects', en: 'Paintbrush', fr: 'Pinceau' },
  { id: 'obj-26', category: 'objects', en: 'Kettle', fr: 'Bouilloire' },
  { id: 'obj-27', category: 'objects', en: 'Trainers', fr: 'Baskets' },
  { id: 'obj-28', category: 'objects', en: 'Rubbish Bin', fr: 'Poubelle' },
  { id: 'obj-29', category: 'objects', en: 'Suitcase', fr: 'Valise' },
  { id: 'obj-30', category: 'objects', en: 'Toaster', fr: 'Grille-pain' },
  { id: 'obj-31', category: 'objects', en: 'Postbox', fr: 'Boîte aux lettres' },
  { id: 'obj-32', category: 'objects', en: 'Compass', fr: 'Boussole' },
  { id: 'obj-33', category: 'objects', en: 'Binoculars', fr: 'Jumelles' },
  { id: 'obj-34', category: 'objects', en: 'Magnet', fr: 'Aimant' },
  { id: 'obj-35', category: 'objects', en: 'Padlock', fr: 'Cadenas' },
  { id: 'obj-36', category: 'objects', en: 'Jumper', fr: 'Pull' },
  { id: 'obj-37', category: 'objects', en: 'Wellington Boots', fr: 'Bottes de pluie' },
  { id: 'obj-38', category: 'objects', en: 'Frying Pan', fr: 'Poêle' },
  { id: 'obj-39', category: 'objects', en: 'Watering Can', fr: 'Arrosoir' },
  { id: 'obj-40', category: 'objects', en: 'Book', fr: 'Livre' },
  { id: 'obj-41', category: 'objects', en: 'Traffic Cone', fr: 'Cône de chantier' },
  { id: 'obj-42', category: 'objects', en: 'Lamp', fr: 'Lampe' },

  // Places & Nature (42)
  { id: 'nat-01', category: 'nature', en: 'Eiffel Tower', fr: 'Tour Eiffel' },
  { id: 'nat-02', category: 'nature', en: 'Volcano', fr: 'Volcan' },
  { id: 'nat-03', category: 'nature', en: 'Igloo', fr: 'Igloo' },
  { id: 'nat-04', category: 'nature', en: 'Campfire', fr: 'Feu de camp' },
  { id: 'nat-05', category: 'nature', en: 'Lighthouse', fr: 'Phare' },
  { id: 'nat-06', category: 'nature', en: 'Castle', fr: 'Château' },
  { id: 'nat-07', category: 'nature', en: 'Pyramid', fr: 'Pyramide' },
  { id: 'nat-08', category: 'nature', en: 'Cactus', fr: 'Cactus' },
  { id: 'nat-09', category: 'nature', en: 'Palm Tree', fr: 'Palmier' },
  { id: 'nat-10', category: 'nature', en: 'Rainbow', fr: 'Arc-en-ciel' },
  { id: 'nat-11', category: 'nature', en: 'Tornado', fr: 'Tornade' },
  { id: 'nat-12', category: 'nature', en: 'Waterfall', fr: 'Cascade' },
  { id: 'nat-13', category: 'nature', en: 'Bridge', fr: 'Pont' },
  { id: 'nat-14', category: 'nature', en: 'Windmill', fr: 'Moulin à vent' },
  { id: 'nat-15', category: 'nature', en: 'Tent', fr: 'Tente' },
  { id: 'nat-16', category: 'nature', en: 'Island', fr: 'Île déserte' },
  { id: 'nat-17', category: 'nature', en: 'Mushroom', fr: 'Champignon' },
  { id: 'nat-18', category: 'nature', en: 'Sunflower', fr: 'Tournesol' },
  { id: 'nat-19', category: 'nature', en: 'Mountain', fr: 'Montagne' },
  { id: 'nat-20', category: 'nature', en: 'Crescent Moon', fr: 'Croissant de lune' },
  { id: 'nat-21', category: 'nature', en: 'Treehouse', fr: 'Cabane dans les arbres' },
  { id: 'nat-22', category: 'nature', en: 'Snowflake', fr: 'Flocon de neige' },
  { id: 'nat-23', category: 'nature', en: 'Lightning Bolt', fr: 'Éclair' },
  { id: 'nat-24', category: 'nature', en: 'Saturn', fr: 'Saturne' },
  { id: 'nat-25', category: 'nature', en: 'Barn', fr: 'Grange' },
  { id: 'nat-26', category: 'nature', en: 'Big Ben', fr: 'Big Ben' },
  { id: 'nat-27', category: 'nature', en: 'Iceberg', fr: 'Iceberg' },
  { id: 'nat-28', category: 'nature', en: 'Cinema', fr: 'Cinéma' },
  { id: 'nat-29', category: 'nature', en: 'Beach', fr: 'Plage' },
  { id: 'nat-30', category: 'nature', en: 'Cave', fr: 'Grotte' },
  { id: 'nat-31', category: 'nature', en: 'Coral Reef', fr: 'Récif de corail' },
  { id: 'nat-32', category: 'nature', en: 'Glacier', fr: 'Glacier' },
  { id: 'nat-33', category: 'nature', en: 'Oasis', fr: 'Oasis' },
  { id: 'nat-34', category: 'nature', en: 'Pine Tree', fr: 'Sapin' },
  { id: 'nat-35', category: 'nature', en: 'Rose', fr: 'Rose' },
  { id: 'nat-36', category: 'nature', en: 'Tulip', fr: 'Tulipe' },
  { id: 'nat-37', category: 'nature', en: 'Acorn', fr: 'Gland' },
  { id: 'nat-38', category: 'nature', en: 'Maple Leaf', fr: "Feuille d'érable" },
  { id: 'nat-39', category: 'nature', en: 'Raincloud', fr: 'Nuage de pluie' },
  { id: 'nat-40', category: 'nature', en: 'Comet', fr: 'Comète' },
  { id: 'nat-41', category: 'nature', en: 'Pond', fr: 'Étang' },
  { id: 'nat-42', category: 'nature', en: 'Cottage', fr: 'Chaumière' },

  // Actions & Fun (42)
  { id: 'fun-01', category: 'fun', en: 'Snowman', fr: 'Bonhomme de neige' },
  { id: 'fun-02', category: 'fun', en: 'Rocket', fr: 'Fusée' },
  { id: 'fun-03', category: 'fun', en: 'Pirate Ship', fr: 'Bateau pirate' },
  { id: 'fun-04', category: 'fun', en: 'Hot Air Balloon', fr: 'Montgolfière' },
  { id: 'fun-05', category: 'fun', en: 'UFO', fr: 'Soucoupe volante' },
  { id: 'fun-06', category: 'fun', en: 'Robot', fr: 'Robot' },
  { id: 'fun-07', category: 'fun', en: 'Ghost', fr: 'Fantôme' },
  { id: 'fun-08', category: 'fun', en: 'Mermaid', fr: 'Sirène' },
  { id: 'fun-09', category: 'fun', en: 'Unicorn', fr: 'Licorne' },
  { id: 'fun-10', category: 'fun', en: 'Dragon', fr: 'Dragon' },
  { id: 'fun-11', category: 'fun', en: 'Submarine', fr: 'Sous-marin' },
  { id: 'fun-12', category: 'fun', en: 'Rollercoaster', fr: 'Montagnes russes' },
  { id: 'fun-13', category: 'fun', en: 'Ferris Wheel', fr: 'Grande roue' },
  { id: 'fun-14', category: 'fun', en: 'Skateboard', fr: 'Planche à roulettes' },
  { id: 'fun-15', category: 'fun', en: 'Surfboard', fr: 'Planche de surf' },
  { id: 'fun-16', category: 'fun', en: 'Kite', fr: 'Cerf-volant' },
  { id: 'fun-17', category: 'fun', en: 'Treasure Chest', fr: 'Coffre au trésor' },
  { id: 'fun-18', category: 'fun', en: 'Magic Wand', fr: 'Baguette magique' },
  { id: 'fun-19', category: 'fun', en: 'Helicopter', fr: 'Hélicoptère' },
  { id: 'fun-20', category: 'fun', en: 'Scarecrow', fr: 'Épouvantail' },
  { id: 'fun-21', category: 'fun', en: 'Bowling Pin', fr: 'Quille de bowling' },
  { id: 'fun-22', category: 'fun', en: 'Trophy', fr: 'Trophée' },
  { id: 'fun-23', category: 'fun', en: 'Parachute', fr: 'Parachute' },
  { id: 'fun-24', category: 'fun', en: 'Fireworks', fr: "Feu d'artifice" },
  { id: 'fun-25', category: 'fun', en: 'Disco Ball', fr: 'Boule à facettes' },
  { id: 'fun-26', category: 'fun', en: 'Football', fr: 'Ballon de football' },
  { id: 'fun-27', category: 'fun', en: 'Double-Decker Bus', fr: 'Bus à impériale' },
  { id: 'fun-28', category: 'fun', en: 'Sailboat', fr: 'Voilier' },
  { id: 'fun-29', category: 'fun', en: 'Steam Train', fr: 'Train à vapeur' },
  { id: 'fun-30', category: 'fun', en: 'Aeroplane', fr: 'Avion' },
  { id: 'fun-31', category: 'fun', en: 'Trampoline', fr: 'Trampoline' },
  { id: 'fun-32', category: 'fun', en: 'Boomerang', fr: 'Boomerang' },
  { id: 'fun-33', category: 'fun', en: 'Chess Piece', fr: "Pièce d'échecs" },
  { id: 'fun-34', category: 'fun', en: 'Dice', fr: 'Dé à jouer' },
  { id: 'fun-35', category: 'fun', en: 'Wizard Hat', fr: 'Chapeau de sorcier' },
  { id: 'fun-36', category: 'fun', en: 'Rubber Duck', fr: 'Canard en plastique' },
  { id: 'fun-37', category: 'fun', en: 'Teddy Bear', fr: 'Ours en peluche' },
  { id: 'fun-38', category: 'fun', en: 'Piñata', fr: 'Piñata' },
  { id: 'fun-39', category: 'fun', en: 'Hammock', fr: 'Hamac' },
  { id: 'fun-40', category: 'fun', en: 'Sledge', fr: 'Luge' },
  { id: 'fun-41', category: 'fun', en: 'Lift', fr: 'Ascenseur' },
  { id: 'fun-42', category: 'fun', en: 'Carousel', fr: 'Carrousel' },
];

const STORAGE_PREFIX = 'fake_artist_deck_queue_v1:';
const RECENT_LIMIT = 5;

function shuffleIds(ids) {
  const arr = [...ids];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function readPersistedQueue(storageKey) {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(storageKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.queue)) return null;
    return {
      queue: parsed.queue,
      recent: Array.isArray(parsed.recent) ? parsed.recent : [],
    };
  } catch {
    return null;
  }
}

function writePersistedQueue(storageKey, data) {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(storageKey, JSON.stringify(data));
  } catch {
    // Ignore storage quota or private mode errors
  }
}

function buildReshuffledQueue(poolIds, recentIds) {
  const recentSet = new Set(recentIds.slice(-RECENT_LIMIT));
  const front = shuffleIds(poolIds.filter((id) => !recentSet.has(id)));
  const back = shuffleIds(poolIds.filter((id) => recentSet.has(id)));
  return [...front, ...back];
}

export function pickRandomPrompt(category = 'all', usedIds = []) {
  const catKey = category && CATEGORY_MAP[category] ? category : 'all';
  let pool = catKey === 'all' ? PROMPTS : PROMPTS.filter((p) => p.category === catKey);
  if (pool.length === 0) pool = PROMPTS;

  const byId = new Map(pool.map((p) => [p.id, p]));
  const poolIds = pool.map((p) => p.id);
  const usedSet = new Set(usedIds || []);
  const storageKey = `${STORAGE_PREFIX}${catKey}`;

  const persisted = readPersistedQueue(storageKey);
  let queue = persisted ? persisted.queue.filter((id) => byId.has(id)) : [];
  let recent = persisted ? persisted.recent.filter((id) => byId.has(id)).slice(-RECENT_LIMIT) : [];

  if (queue.length === 0) {
    queue = buildReshuffledQueue(poolIds, recent);
  }

  let pickIdx = queue.findIndex((id) => !usedSet.has(id));
  if (pickIdx === -1) {
    queue = buildReshuffledQueue(poolIds, recent);
    pickIdx = queue.findIndex((id) => !usedSet.has(id));
    if (pickIdx === -1) pickIdx = 0;
  }

  const [pickedId] = queue.splice(pickIdx, 1);
  recent = [...recent.filter((id) => id !== pickedId), pickedId].slice(-RECENT_LIMIT);
  writePersistedQueue(storageKey, { queue, recent });

  return byId.get(pickedId) || pool[0];
}
