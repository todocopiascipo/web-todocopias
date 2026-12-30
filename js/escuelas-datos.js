/* TODOCOPIAS — datos de la sección Escuelas
   =====================================================================
   IMPORTANTE: las escuelas ahora se cargan desde el Portal de Escuelas (todocopias.com/portal/).
   Este archivo solo se usa si el portal todavía no guardó nada, y como punto de partida
   la primera vez que se entra al portal. Los cambios hechos acá no pisan lo cargado en el portal.

   Escuela
     estado: 'visible'  → aparece en la web
             'borrador' → no aparece (para ir cargándola tranquilos)
     logo:   imagen del escudo o logo de la escuela

   Ciclos: los cuadernillos de cada año van en su propio ciclo.
     estado: 'activo'     → es el que se muestra y toma pedidos
             'ejemplo'    → se muestra con el cartel de "Ejemplo" (texto en "cartel")
                            y también toma pedidos, para mostrar cómo funciona
             'archivado'  → no se muestra; queda guardado para consultar
             'preparacion'→ no se muestra; para ir cargando el año que viene
     Si hay un ciclo activo se muestra ese; si no, el de ejemplo.
     Para pasar de año: el viejo a 'archivado' y el nuevo a 'activo'.

   Cuadernillo
     precio:  precio final (lo que paga la familia). Se carga a mano.
     portada: imagen de la tapa. Si no tiene, se dibuja una tapa con el nombre.
     paginas: opcional; si está, se muestra.
   ===================================================================== */

var TC_ESCUELAS = [

  {
    id: 'patagonia',                       // va en la dirección: escuela.html?e=patagonia
    nombre: 'Colegio Patagonia',
    estado: 'visible',
    logo: 'img/escuelas/patagonia/logo.png',
    ciclos: [
      {
        anio: '2026',
        estado: 'ejemplo',
        cartel: 'Ejemplo: cuadernillos 2026',
        niveles: [
          {
            nivel: 'Inicial',
            grados: [
              { grado: 'Sala de 3', cuadernillos: [
                  { id: 'sala3-abejitas', nombre: 'Cuadernillo Sala Abejitas', paginas: 50, precio: 10000, portada: 'img/escuelas/patagonia/sala3-abejitas.jpg' },
                  { id: 'sala3-booklet', nombre: 'Inglés', paginas: 36, precio: 7200, portada: 'img/escuelas/patagonia/sala3-booklet.jpg' }
              ] },
              { grado: 'Sala de 4', cuadernillos: [
                  { id: 'sala4-cuadernillo', nombre: 'Cuadernillo de actividades', paginas: 63, precio: 12600, portada: 'img/escuelas/patagonia/sala4-cuadernillo.jpg' },
                  { id: 'sala4-booklet', nombre: 'Inglés', paginas: 54, precio: 10800, portada: 'img/escuelas/patagonia/sala4-booklet.jpg' }
              ] },
              { grado: 'Sala de 5', cuadernillos: [
                  { id: 'sala5-girasoles', nombre: 'Cuadernillo de actividades', paginas: 56, precio: 11200, portada: 'img/escuelas/patagonia/sala5-girasoles.jpg' },
                  { id: 'sala5-booklet', nombre: 'Inglés', paginas: 59, precio: 11800, portada: 'img/escuelas/patagonia/sala5-booklet.jpg' }
              ] }
            ]
          },
          {
            nivel: 'Primario',
            grados: [
              { grado: '1er grado', cuadernillos: [
                  { id: 'g1-cuadernillo', nombre: 'Cuadernillo de tareas', paginas: 151, precio: 30200, portada: 'img/escuelas/patagonia/g1-cuadernillo.jpg' },
                  { id: 'g1-ingles', nombre: 'Inglés', paginas: 68, precio: 13600, portada: 'img/escuelas/patagonia/g1-ingles.jpg' }
              ] },
              { grado: '2do grado', cuadernillos: [
                  { id: 'g2-cuadernillo', nombre: 'Cuadernillo de Lenguaje', paginas: 250, precio: 50000, portada: 'img/escuelas/patagonia/g2-cuadernillo.jpg' },
                  { id: 'g2-tareas', nombre: 'Cuadernillo de tareas del hogar', paginas: 123, precio: 24600, portada: 'img/escuelas/patagonia/g2-tareas.jpg' },
                  { id: 'g2-ingles', nombre: 'Inglés', paginas: 116, precio: 23200, portada: 'img/escuelas/patagonia/g2-ingles.jpg' }
              ] },
              { grado: '3er grado', cuadernillos: [
                  { id: 'g3-abc', nombre: 'Cuadernillo de actividades', paginas: 265, precio: 53000, portada: 'img/escuelas/patagonia/g3-abc.jpg' },
                  { id: 'g3-ingles', nombre: 'Inglés', paginas: 80, precio: 16000, portada: 'img/escuelas/patagonia/g3-ingles.jpg' }
              ] },
              { grado: '4to grado', cuadernillos: [
                  { id: 'g4-sociales', nombre: 'Ciencias Sociales', paginas: 66, precio: 13200, portada: 'img/escuelas/patagonia/g4-sociales.jpg' },
                  { id: 'g4-escritura', nombre: 'Caligrafía', paginas: 189, precio: 37800, portada: 'img/escuelas/patagonia/g4-escritura.jpg' },
                  { id: 'g4-ingles', nombre: 'Inglés', paginas: 84, precio: 16800, portada: 'img/escuelas/patagonia/g4-ingles.jpg' }
              ] },
              { grado: '5to grado', cuadernillos: [
                  { id: 'g5-sociales', nombre: 'Ciencias Sociales', paginas: 66, precio: 13200, portada: 'img/escuelas/patagonia/g5-sociales.jpg' },
                  { id: 'g5-escritura', nombre: 'Cuadernillo de Escritura', paginas: 104, precio: 20800, portada: 'img/escuelas/patagonia/g5-escritura.jpg' },
                  { id: 'g5-ingles', nombre: 'Inglés', paginas: 119, precio: 23800, portada: 'img/escuelas/patagonia/g5-ingles.jpg' }
              ] },
              { grado: '6to grado', cuadernillos: [
                  { id: 'g6-lengua', nombre: 'Prácticas del Lenguaje', paginas: 37, precio: 7400, portada: 'img/escuelas/patagonia/g6-lengua.jpg' },
                  { id: 'g6-ingles', nombre: 'Inglés', paginas: 120, precio: 24000, portada: 'img/escuelas/patagonia/g6-ingles.jpg' }
              ] },
              { grado: '7mo grado', cuadernillos: [
                  { id: 'g7-escritura', nombre: 'Cuadernillo de Escritura', paginas: 73, precio: 14600, portada: 'img/escuelas/patagonia/g7-escritura.jpg' },
                  { id: 'g7-ingles', nombre: 'Inglés', paginas: 91, precio: 18200, portada: 'img/escuelas/patagonia/g7-ingles.jpg' }
              ] }
            ]
          },
          {
            nivel: 'Secundario',
            grados: [
              { grado: '1er año', cuadernillos: [
                  { id: 'a1-geografia', nombre: 'Geografía', paginas: 37, precio: 7400, portada: 'img/escuelas/patagonia/a1-geografia.jpg' },
                  { id: 'a1-ingles', nombre: 'Inglés: What\'s Up 1', paginas: 107, precio: 21400, portada: 'img/escuelas/patagonia/a1-ingles.jpg' }
              ] },
              { grado: '2do año', cuadernillos: [
                  { id: 'a2-ingles', nombre: 'Inglés: What\'s Up 2', paginas: 107, precio: 21400, portada: 'img/escuelas/patagonia/a2-ingles.jpg' }
              ] }
            ]
          },
          {
            nivel: 'Comunicaciones',
            grados: [
              { grado: '', cuadernillos: [
                  { id: 'comunicaciones-primario', nombre: 'Cuaderno de comunicaciones', grado: 'Primario', precio: 9000, portada: 'img/escuelas/patagonia/comunicaciones-primario.jpg' },
                  { id: 'comunicaciones-secundario', nombre: 'Cuaderno de comunicaciones', grado: 'Secundario', precio: 9000, portada: 'img/escuelas/patagonia/comunicaciones-secundario.jpg' }
              ] }
            ]
          }
        ]
      }
    ]
  }

];
