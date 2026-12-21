import React, { useMemo, useState } from "react";

const personajes = [
  ["Jason Duval", "Protagonista. Exsoldado, vive en Key Lento y trabaja para Brian Heder."],
  ["Lucia Caminos", "Protagonista. De Liberty City, familia puertorriqueña; sale de prisión al empezar."],
  ["Capitán Aldo Méndez", "Policía corrupto y villano principal. Vice City, desde el capítulo 1."],
  ["Brian y Lori Heder", "Contrabandistas veteranos, jefes y caseros de Jason en las Keys."],
  ["Cal Hampton", "Mejor amigo de Jason, técnico paranoico de las Keys."],
  ["Dre'Quan Priest y Real Dimez", "Dueño de Only Raw Records y su dúo de rap Bae-Luxe y Roxy. Vice City."],
  ["Boobie Ike", "Dueño del club Jack of Hearts y del piso de la pareja. Vice City."],
  ["Raul Bautista", "Ladrón de bancos que recluta a la pareja. Vice City, capítulo 3 en adelante."],
  ["Kordell Grant", "Banda rival de Raul, gimnasio Ajax. Vice City, capítulo 4."],
  ["Giorgio Gallo", "Capo italiano, dueño de la naviera Bilgeco. Final de los capítulos 4-5."],
  ["Mia y Lorena Caminos", "Madre (inmobiliaria) y tía de Lucia. Vice City y Hamlet."],
  ["Yasmani Cabrera y Randy Kozlov", "Reducidores: joyas y robos en Little Cuba, autos en Vice City."],
  ["Abe Gonzalez y Danica Howard", "Abogado de la pareja y fiscal estatal, tramo final."],
];
const bandas = [
  ["Kingfishers", "Grassrivers y Pelican Valley. Contrabando por agua; enemigos de Brian."],
  ["Kolts & Associates", "Port Gellhorn. Tráfico de analgésicos; Dunk les debe dinero."],
  ["M7", "Hamlet. Banda de Terro y Viper: metanfetamina y extorsión."],
  ["La Polilla Negra", "Watson Bay. Cártel colombiano; blanquea en Sinfrontera Bank."],
  ["Final Chapter MC", "Ambrosia. Moteros del bar The Thirsty Wolf: meta y extorsión."],
  ["San4San (S4S)", "La Perle, Vice City. Droga callejera; Boobie te manda a cobrarles."],
  ["PTT Youngin$", "Southside, Vice City. Banda callejera, solo operaciones."],
  ["Guardia Brothers", "Little Cuba. Mafia cubana: droga, robos y secuestros."],
  ["Otras facciones", "Mafia albanesa, FAP, culto Cellerica, activistas Dodos, Thrillbilly Mud Club y la policía corrupta de Méndez."],
];
const finales = [
  ["Two Years Later (el mejor)", "Relación Hot Together + 2.000.000 $ en Family Savings + ambos Professional. En el camión dispara a Méndez (Shoot), luego Swim for It y Exit. Lucia paga la salida de Jason y la familia se va junta."],
  ["Jason Takes the Fall (bueno)", "Igual que el mejor pero con menos de 2.000.000 $ ahorrados. Jason va a prisión; Lucia escapa y cría a Tomás."],
  ["Jason Escapes with Rocco (secreto)", "Rompe la relación al inicio de Protective Custody, con 500.000 $ o más y ambos Professional. Lucia se entrega y sale libre; Jason escapa y le deja una bolsa de dinero."],
  ["Méndez's Deal (el peor)", "Acepta el trato (Take Deal) estando aún en pareja. Méndez los usa y los detiene."],
  ["Defend Jason (malo)", "Relación mala: llegas a la torre de Gallo y eliges Defend Jason. Mueren los dos."],
  ["The Sacrifice (malo)", "Relación mala: en la torre elige Stay Down. Jason muere y Lucia vuelve al crimen."],
  ["Failed Escape (malo)", "Swim for It con perfil Violent, Psycho o Irredeemable y deja expirar Exit. Mueren los dos."],
  ["No Surrender (malo)", "Elige No Surrender en el puente. Mueren los dos; la familia de Lucia cría a Tomás."],
];
const alien = [
  ["Parte 1, abducción (capítulo 2 en adelante, solo y de madrugada, desde las 2:00): busca el coche abandonado con puertas abiertas y luces parpadeantes al noroeste del Starlet Motel, sigue el rastro de ropa hasta el haz de luz, habla con la mujer y de vuelta al coche el OVNI te abduce. Trofeo «The Truth Is Out There».", [["random-event-815", "Ver el coche abandonado en el mapa"], ["random-event-819", "Ver el punto alternativo"]]],
  ["Parte 2, el sueño: duerme en un piso franco con el mismo personaje hasta soñar. Sala de huevos agachado por la izquierda, gira la Tierra, anota tu código contando las rayas luminosas (cambia en cada partida), panel 4-3-4-3-1 y palanca, leche de la izquierda a la máquina de la derecha; no abras la puerta central.", []],
  ["Parte 3, laboratorio real: recinto vallado junto a la torre de radio de Southpoint Airfield, al sur de Hamlet. Guarda partida antes, entra con tu código, repite panel y leche, cúrate al máximo, coge al alien y huye del gas hasta el exterior. Recompensa: salud, resistencia y Focus máximos permanentes.", [["easter-egg-019", "Ver el laboratorio en el mapa"]]],
];
const desaparecidos = [
  ["Capítulo 2, Port Gellhorn: examina los carteles de desaparecidos en la recepción del Starlet Motel. Se añade la línea Kelly County Tip Line (555-MISSING).", []],
  ["Almacén frente al taller de Moses: entra a rastras por el lateral derecho y fotografía las tres fotos enmarcadas de las taquillas.", [["random-event-027", "Ver «Investigar las fotos» en el mapa"]]],
  ["Encuentra y denuncia los tres cuerpos: Susanne Keeble en el maletero del coche rosa PRTYGRL del desguace, Patrick Murray bajo las tablas de la caravana azul y Donald Miller en el coche hundido del estanque (ojo con los caimanes).", [["random-event-044", "Coche rosa PRTYGRL"], ["random-event-862", "Caravana"], ["random-event-043", "Coche hundido"]]],
  ["Desenlace: el operador es Alvan West, el asesino. Acompañado, tu pareja lo mata en el almacén; solo, te secuestra y tu pareja te rescata en la mina de Lummox County siguiendo las luces verdes. Sin dinero; cuenta para Strangers & Freaks y mejora la relación.", [["random-event-687", "Ver el almacén final en el mapa"]]],
];

function Bloque({ titulo, filas }) {
  return (
    <>
      <h3>{titulo}</h3>
      {filas.map(([a, b]) => (
        <div className="goal lore" key={a}>
          <strong>{a}</strong>
          <p>{b}</p>
        </div>
      ))}
    </>
  );
}

function Pasos({ filas, porId, select }) {
  return filas.map(([t, puntos]) => (
    <div className="goal" key={t.slice(0, 24)}>
      <div>
        <p>{t}</p>
        {puntos
          .filter(([id]) => porId.has(id))
          .map(([id, etiqueta]) => (
            <button
              className="jump"
              key={id}
              onClick={() => select?.(porId.get(id))}
            >
              📍 {etiqueta}
            </button>
          ))}
      </div>
    </div>
  ));
}

export default function Historia({ items = [], select }) {
  const porId = useMemo(() => new Map(items.map((p) => [p.id, p])), [items]);
  const [ver, setVer] = useState(false);
  return (
    <div className="guide">
      <h2>Historia</h2>
      <p>
        Personajes, bandas y finales de GTA VI. La sección de finales y
        secretos contiene spoilers.
      </p>
      <Bloque titulo="Personajes" filas={personajes} />
      <Bloque titulo="Bandas y facciones" filas={bandas} />
      {!ver ? (
        <button className="album spoiler" onClick={() => setVer(true)}>
          Mostrar finales y secretos (spoilers)
        </button>
      ) : (
        <>
          <h3>Finales: cómo lograrlos</h3>
          <p>
            Lo deciden la relación Jason-Lucia, el ahorro Family Savings de
            BuckMe (metas 5.000, 15.000, 100.000 y 2.000.000 $), el perfil
            criminal de cada uno y las últimas elecciones. Guarda manual
            antes de Protective Custody para ver varios finales.
          </p>
          {finales.map(([a, b]) => (
            <div className="goal lore" key={a}>
              <strong>{a}</strong>
              <p>{b}</p>
            </div>
          ))}
          <h3>Easter egg alienígena paso a paso</h3>
          <Pasos filas={alien} porId={porId} select={select} />
          <h3>Desaparecidos de Alvan West (capítulo 2)</h3>
          <Pasos filas={desaparecidos} porId={porId} select={select} />
        </>
      )}
    </div>
  );
}
