export const folders = {
  Personal: { garage: ["Garajes", "Warehouse", "Garage"] },
  "Atracos y dinero": {
    towatm: ["Cajeros remolcables", "Truck", "Towable ATM"],
    kittylab: [
      "Laboratorios de Kitty Litter",
      "FlaskConical",
      "Kitty Litter Lab",
    ],
    gang: ["Operaciones ilegales", "Badge", "Gang operation"],
    fence: ["Peristas", "Handshake", "Fence"],
    payday: ["Préstamos rápidos", "Wallet", "Payday loan"],
    smash: ["Smash ’n’ Grabs", "ShoppingBag", "Smash 'n' Grab"],
  },
  Actividades: {
    bridge: ["Bajo el puente", "Bridge", "Under the bridge"],
    hoop: ["Baloncesto", "CircleDot", "Basketball hoop"],
    pool: ["Billar", "CircleDotDashed", "Pool"],
    range: ["Campos de tiro", "Target", "Shooting range"],
    drone: ["Carreras de drones", "Drone", "Drone race"],
    hunting: ["Caza", "PawPrint", "Hunting"],
    compound: ["Complejos de banda", "Castle", "Gang compound"],
    challenge: ["Desafíos de carreras", "Medal"],
    event: ["Eventos aleatorios", "MessageCircleQuestion", "Random event"],
    desaparecidos: ["Desaparecidos de Port Gellhorn", "SearchX"],
    golf: ["Golf", "FlagTriangleRight", "Golf"],
    gym: ["Gimnasios", "Dumbbell", "Gym"],
    meditation: ["Meditación", "Flower2", "Meditation spot"],
    mini: ["Minigolf", "FlagTriangleLeft", "Mini golf"],
    parachute: ["Paracaidismo", "Wind", "Parachuting"],
    knife: ["Vuelos de cuchilla", "PlaneTakeoff", "Knife flight"],
  },

  Vehículos: {
    airport: ["Aeropuertos y aeródromos", "Plane", "Airport"],
    rent: ["Alquiler de vehículos", "KeyRound", "Vehicle rental"],
    parking: ["Aparcamientos", "SquareParking", "Parking Garage"],
    spawn: ["Apariciones de vehículos", "CarFront", "Vehicle spawn"],
    ev: ["Cargadores eléctricos", "PlugZap", "EV charger"],
    wyman: ["Clásicos de Wyman", "CarTaxiFront"],
    request: ["Encargos de vehículos", "ClipboardList", "Vehicle request"],
    station: ["Tren y metro", "TramFront", "Station"],
    gas: ["Gasolineras", "Fuel", "Gas station"],
    heli: ["Helipuertos", "CircleParking", "Helipad"],
    wash: ["Lavaderos", "Droplets", "Car wash"],
    bus: ["Paradas de autobús", "BusFront", "Bus stop"],
    spray: ["Pay ’n’ Spray", "PaintBucket"],
    marina: ["Puertos deportivos", "Sailboat", "Marina"],
    tuning: ["Talleres de tuneo", "Wrench", "Mod shop"],
    ferry: ["Terminales de ferry", "Ship", "Ferry"],
  },
  "Comida y bebida": {
    bar: ["Bares", "Martini", "Bar"],
    cafe: ["Cafés y comida para llevar", "Coffee", "Café and takeout"],
    streetfood: ["Comida callejera", "Sandwich", "Street food"],
    fast: ["Comida rápida", "Pizza"],
    club: ["Discotecas", "Disc3", "Nightclub"],
    liquor: ["Licorerías", "Wine"],
    convenience: ["Tiendas de conveniencia", "Store"],
  },
  Estilo: {
    shoe: ["Calzado", "Footprints", "Shoe shop"],
    tech: ["Electrónica", "Headphones", "Electronics", "Phone Store"],
    hair: ["Peluquería y belleza", "Scissors", "Hair salon"],
    casual: ["Casual y urbana", "Shirt", "Clothes shop"],
    sport: ["Ropa deportiva", "Dumbbell"],
    formal: ["Ropa formal", "BriefcaseBusiness"],
    gifts: ["Recuerdos y bañadores", "Gift"],
    thrift: ["Segunda mano", "Recycle"],
    tattoo: ["Tatuajes", "PenTool", "Tattoo parlour"],
  },
  Lugares: {
    police: ["Comisarías", "Shield", "Police station"],
    hospital: ["Hospitales", "Hospital", "Hospital"],
    fire: ["Parques de bomberos", "Flame", "Fire station"],
    town: ["Localidades", "MapPinned", "City / Town"],
  },
  Coleccionables: {
    noflush: ["WAiNK · Marcas No Flusher", "ScanText"],
    peewee: ["WAiNK · Vallas de Peewees", "PanelTop"],
    comic: ["Cómics", "BookOpenText", "Comics"],
    stylemag: [
      "Revistas de estilo",
      "BookMarked",
      "Lucia's Magazine Style",
      "Jason's Magazine Style",
      "Magazine Tattoo",
    ],
    sculpt: ["WAiNK · Esculturas", "Shapes", "WAiNK sculpture"],
    scanplace: ["WAiNK · Monumentos", "Landmark", "WAiNK landmark"],
    kenton: ["Reliquias de Kenton", "Gem"],
  },
  "Tiendas y servicios": { atm: ["Cajeros automáticos", "Banknote", "ATM"] },
  Objetos: {
    ammu: ["Ammu-Nation", "Store", "Ammu-Nation"],
    pickup: ["Armas para recoger", "PackagePlus", "Weapon pickup"],
    unique: ["Armas legendarias", "Star", "Unique Weapon"],
  },
};
export const extras = Object.assign({}, ...Object.values(folders));
const types = new Map(
  Object.entries(extras).flatMap(([key, r]) => r.slice(2).map((t) => [t, key])),
);
export function classify(p) {
  let k = types.get(p.type) || p.kind;
  if (k === "casual") {
    if (/Alpha Sports|Endzone|Eris/i.test(p.name)) k = "sport";
    else if (/Nola|Ferruccio/i.test(p.name)) k = "formal";
    else if (/Thrift|Froogal|Bargain World|Nifty Threads/i.test(p.name))
      k = "thrift";
    else if (
      !/Slinger|Stock 305|This . That|Suburban|Drip Drops|Mid -|Urban Legendz/i.test(
        p.name,
      )
    )
      k = "gifts";
  }
  if (
    p.type === "Food and drink" &&
    /Burger Shot|Cluckin|Chacey|Peewees|Taco Bomb|Pollo Diablo|Marbles|Lucky Plucker/i.test(
      p.name,
    )
  )
    k = "fast";
  if (k === "race" && /Trial|Stunt Run/i.test(p.name)) k = "challenge";
  if (
    k === "waink" &&
    /no.?flusher|stop.!? don.t flush|manhole tag/i.test(p.name)
  )
    k = "noflush";
  if (k === "waink" && /Pee Wee.s Billboard/i.test(p.name)) k = "peewee";
  return k;
}
export const natives = {
  "native-shop-regions": { native_region_liquor_stores: "liquor" },
  "native-cafes-convenience": {
    native_region_convenience_stores: "convenience",
  },
  "native-vehicle-services": { native_pay_n_spray: "spray" },
  "native-catalog-locations": { native_wyman_cars: "wyman" },
  "native-kenton-relics": { native_kenton_relics: "kenton" },
};
export function supplement(file, rows) {
  const result = [];
  for (const group of rows) {
    const k = natives[file][group.key];
    if (!k) continue;
    for (const m of group.markers) {
      const x = 512 + m.x / 32,
        y = 512 - m.y / 32;
      if (x < 176 || x > 666 || y < 200 || y > 775 || !Number.isFinite(x + y))
        continue;
      result.push({
        id: "jr-" + m.key,
        k,
        x: +x.toFixed(3),
        y: +y.toFixed(3),
        title: extras[k][0],
        hint: "Punto comunitario de GTAVIMap",
        zone: "Leonida",
      });
    }
  }
  return result;
}
