/* TODOCOPIAS — datos de la sección Escuelas
   =====================================================================
   Para sumar una escuela: copiá un bloque { ... } de la lista ESCUELAS,
   cambiale los datos y guardá. No hace falta tocar nada más.

   estado:
     'borrador' → no se ve en la web (para ir cargándola tranquilos)
     'demo'     → se ve, con el cartel de "Ejemplo" (texto en "cartel")
     'activa'   → se ve normal y se puede pedir

   Precio de cada cuadernillo:
     - Si el cuadernillo tiene "precio", se usa ese.
     - Si no, se calcula: páginas × precioPorPagina de la escuela.
     La web muestra solo el precio final, nunca el precio por página.

   Portadas: la primera hoja del PDF como imagen, en
     img/escuelas/<id de la escuela>/<id del cuadernillo>.jpg
     Si un cuadernillo no tiene "portada", se dibuja una tapa con el nombre.

   revisar: notas internas de lo que no se leyó claro en el PDF.
     No se muestran en la web; sirven para no olvidarse de confirmarlo.
   ===================================================================== */

/* Grupo Comunicaciones (precio fijo). Las tapas son las de Colegio Patagonia:
   para otra escuela, copiá este bloque con otro nombre y cambiá las portadas. */
var TC_COMUNICACIONES = {
  nivel: 'Comunicaciones',
  grados: [
    {
      grado: '',
      cuadernillos: [
        { id: 'comunicaciones-primario', nombre: 'Cuaderno de comunicaciones', grado: 'Primario', precio: 9000, portada: 'img/escuelas/patagonia/comunicaciones-primario.jpg' },
        { id: 'comunicaciones-secundario', nombre: 'Cuaderno de comunicaciones', grado: 'Secundario', precio: 9000, portada: 'img/escuelas/patagonia/comunicaciones-secundario.jpg' }
      ]
    }
  ]
};

var TC_ESCUELAS = [

  {
    id: 'patagonia',                       // va en la dirección: escuela.html?e=patagonia
    nombre: 'Colegio Patagonia',
    estado: 'demo',
    cartel: 'Ejemplo: cuadernillos 2026',
    logo: 'img/escuelas/patagonia/logo.png',
    precioPorPagina: 200,
    niveles: [
      {
        nivel: 'Inicial',
        grados: [
          { grado: 'Sala de 3', cuadernillos: [
            { id: 'sala3-abejitas', nombre: 'Cuadernillo Sala Abejitas', paginas: 50, portada: 'img/escuelas/patagonia/sala3-abejitas.jpg', revisar: 'La tapa dice Sala 2 y 3; la carpeta dice Sala 3' },
            { id: 'sala3-booklet', nombre: 'Inglés', paginas: 36, portada: 'img/escuelas/patagonia/sala3-booklet.jpg' }
          ] },
          { grado: 'Sala de 4', cuadernillos: [
            { id: 'sala4-cuadernillo', nombre: 'Cuadernillo de actividades', paginas: 63, portada: 'img/escuelas/patagonia/sala4-cuadernillo.jpg', revisar: 'Portada en archivo aparte, no sumada al precio' },
            { id: 'sala4-booklet', nombre: 'Inglés', paginas: 54, portada: 'img/escuelas/patagonia/sala4-booklet.jpg' }
          ] },
          { grado: 'Sala de 5', cuadernillos: [
            { id: 'sala5-girasoles', nombre: 'Cuadernillo de actividades', paginas: 56, portada: 'img/escuelas/patagonia/sala5-girasoles.jpg', revisar: 'Portada en archivo aparte, no sumada al precio; se usó el INTERIOR (56), el original tiene 57' },
            { id: 'sala5-booklet', nombre: 'Inglés', paginas: 59, portada: 'img/escuelas/patagonia/sala5-booklet.jpg' }
          ] }
        ]
      },
      {
        nivel: 'Primario',
        grados: [
          { grado: '1.er grado', cuadernillos: [
            { id: 'g1-cuadernillo', nombre: 'Cuadernillo de tareas', paginas: 151, portada: 'img/escuelas/patagonia/g1-cuadernillo.jpg', revisar: 'Nombre leído de la tapa (texto girado); portada aparte, no sumada' },
            { id: 'g1-ingles', nombre: 'Inglés', paginas: 68, portada: 'img/escuelas/patagonia/g1-ingles.jpg', revisar: 'Portada aparte, no sumada' }
          ] },
          { grado: '2.º grado', cuadernillos: [
            { id: 'g2-cuadernillo', nombre: 'Cuadernillo de Lenguaje', paginas: 250, portada: 'img/escuelas/patagonia/g2-cuadernillo.jpg' },
            { id: 'g2-tareas', nombre: 'Cuadernillo de tareas del hogar', paginas: 123, portada: 'img/escuelas/patagonia/g2-tareas.jpg' },
            { id: 'g2-ingles', nombre: 'Inglés', paginas: 116, portada: 'img/escuelas/patagonia/g2-ingles.jpg', revisar: 'Portada aparte, no sumada' }
          ] },
          { grado: '3.er grado', cuadernillos: [
            { id: 'g3-abc', nombre: 'Cuadernillo de actividades', paginas: 265, portada: 'img/escuelas/patagonia/g3-abc.jpg', revisar: 'Se usó FINAL IMPRIMIBLE (265); portada color aparte, no sumada' },
            { id: 'g3-ingles', nombre: 'Inglés', paginas: 80, portada: 'img/escuelas/patagonia/g3-ingles.jpg', revisar: 'Portada aparte, no sumada' }
          ] },
          { grado: '4.º grado', cuadernillos: [
            { id: 'g4-sociales', nombre: 'Ciencias Sociales', paginas: 66, portada: 'img/escuelas/patagonia/g4-sociales.jpg', revisar: 'Portada aparte, no sumada' },
            { id: 'g4-escritura', nombre: 'Caligrafía', paginas: 189, portada: 'img/escuelas/patagonia/g4-escritura.jpg', revisar: 'Hay dos versiones: IMPRIMIR (189, usada) y COMPLETO (186)' },
            { id: 'g4-ingles', nombre: 'Inglés', paginas: 84, portada: 'img/escuelas/patagonia/g4-ingles.jpg', revisar: 'Portada aparte, no sumada' }
          ] },
          { grado: '5.º grado', cuadernillos: [
            { id: 'g5-sociales', nombre: 'Ciencias Sociales', paginas: 66, portada: 'img/escuelas/patagonia/g5-sociales.jpg' },
            { id: 'g5-escritura', nombre: 'Cuadernillo de Escritura', paginas: 104, portada: 'img/escuelas/patagonia/g5-escritura.jpg' },
            { id: 'g5-ingles', nombre: 'Inglés', paginas: 119, portada: 'img/escuelas/patagonia/g5-ingles.jpg', revisar: 'Portada aparte, no sumada' }
          ] },
          { grado: '6.º grado', cuadernillos: [
            { id: 'g6-lengua', nombre: 'Prácticas del Lenguaje', paginas: 37, portada: 'img/escuelas/patagonia/g6-lengua.jpg' },
            { id: 'g6-ingles', nombre: 'Inglés', paginas: 120, portada: 'img/escuelas/patagonia/g6-ingles.jpg', revisar: 'Portada aparte, no sumada' }
          ] },
          { grado: '7.º grado', cuadernillos: [
            { id: 'g7-escritura', nombre: 'Cuadernillo de Escritura', paginas: 73, portada: 'img/escuelas/patagonia/g7-escritura.jpg', revisar: 'Portada aparte, no sumada' },
            { id: 'g7-ingles', nombre: 'Inglés', paginas: 91, portada: 'img/escuelas/patagonia/g7-ingles.jpg', revisar: 'Portada aparte, no sumada' }
          ] }
        ]
      },
      {
        nivel: 'Secundario',
        grados: [
          { grado: '1.er año', cuadernillos: [
            { id: 'a1-geografia', nombre: 'Geografía', paginas: 37, portada: 'img/escuelas/patagonia/a1-geografia.jpg' },
            { id: 'a1-ingles', nombre: 'Inglés: What\'s Up 1', paginas: 107, portada: 'img/escuelas/patagonia/a1-ingles.jpg' }
          ] },
          { grado: '2.º año', cuadernillos: [
            { id: 'a2-ingles', nombre: 'Inglés: What\'s Up 2', paginas: 107, portada: 'img/escuelas/patagonia/a2-ingles.jpg' }
          ] }
        ]
      },
      TC_COMUNICACIONES
    ]
  }

];
