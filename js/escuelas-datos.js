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

/* Grupo que se repite en todas las escuelas */
var TC_COMUNICACIONES = {
  nivel: 'Comunicaciones',
  grados: [
    {
      grado: '',
      cuadernillos: [
        { id: 'comunicaciones-primario', nombre: 'Cuaderno de comunicaciones', grado: 'Primario', precio: 9000 },
        { id: 'comunicaciones-secundario', nombre: 'Cuaderno de comunicaciones', grado: 'Secundario', precio: 9000 }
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
    logo: '',                              // FALTA: img/escuelas/patagonia/logo.png
    precioPorPagina: 200,
    niveles: [
      /* FALTAN los cuadernillos: se cargan desde los PDF del colegio.
         Modelo de cómo queda cada nivel (borrá las barras y asteriscos para usarlo):

      {
        nivel: 'Primario',
        grados: [
          {
            grado: '1.º grado',
            cuadernillos: [
              { id: 'p1-matematica', nombre: 'Matemática', grado: '1.º grado', paginas: 48, portada: 'img/escuelas/patagonia/p1-matematica.jpg' }
            ]
          }
        ]
      },
      */
      TC_COMUNICACIONES
    ]
  }

];
