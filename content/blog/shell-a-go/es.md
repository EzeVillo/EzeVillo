---
title: Migré 50.000 líneas de shell a Go
slug: de-shell-a-go
date: 2026-12-30
topic: Git Review
summary: Ocho días de trabajo para la CLI y una noche y una mañana para los tests. Qué se rompió en el camino y cómo evité que cambiara el comportamiento.
image: /assets/blog/shell-a-go-es.png
imageAlt: Abrir una review: 11,7 segundos en shell y 1,9 en Go
project: https://git-review.ezevillo.com/
---
Git Review es mi herramienta para revisar pull requests desde la terminal o el IDE. La parte central, la que habla con Git, eran 16.700 líneas de shell. En Windows, abrir una review tardaba casi 12 segundos.

El 6 de diciembre apareció el caso que me hizo tomarlo en serio. Una comprobación de seguridad, de las que corren antes de tocar nada, tardaba **2 minutos y 21 segundos** en mi propio repositorio. Recorría 6.239 carpetas y lanzaba un proceso por cada una.

## Por qué estaba en shell

Porque no empezó como un programa. El 19 de junio eran **tres alias de Git**: uno para empezar una review, otro para terminarla y otro para limpiar.

La idea era ver todo el pull request junto, como si fueran cambios míos sin commitear. Así podía leerlo en mi editor, correrlo y corregir ahí mismo. Al terminar, esas correcciones pasaban a una rama aparte.

Un alias de Git que hace más de una cosa se escribe en shell, y para eso alcanzaba: eran unos pocos comandos de Git, uno detrás de otro. No había nada que compilar y se instalaba con un script.

A los 21 minutos los alias ya eran tres scripts, con 351 líneas. Después vinieron revisar commit por commit, volver a mirar sólo lo nuevo, los comentarios y las extensiones para los IDE, que por debajo llaman a la misma herramienta:

| Fecha | Líneas de shell |
|---|--:|
| 19 de junio | 351 |
| 27 de junio | 2.553 |
| 30 de agosto | 8.313 |
| 10 de noviembre | 12.061 |
| 6 de diciembre | 16.739 |

Nunca hubo un momento en el que elegí shell para un programa de 16.000 líneas. Cada paso era agregar un poco más a algo que funcionaba. En noviembre ya había descartado cambiar de lenguaje, porque no tenía una medición que lo justificara.

## Por qué era lento

El shell abre un proceso para casi todo: cortar un texto, leer una línea, preguntarle algo a Git. En Linux eso es barato. En Windows, hasta una subshell vacía costaba unos 16 milisegundos, y cada operación de la herramienta lanzaba entre 54 y 81 procesos de Git, sin contar los demás.

Ya había probado algo más chico. En noviembre, un programa auxiliar en C se hizo cargo de una parte del trabajo y guardar mejoró apenas un 12,6 %. La coordinación seguía en shell, y ahí se iba el tiempo.

También miré Rust. Como lo caro era crear procesos, la diferencia de rendimiento con Go iba a ser mínima, y yo ya publicaba binarios en Go para la interfaz de terminal. Elegí Go.

## Cuánto tiempo fue de verdad

El primer commit es del 7 de diciembre y la versión en Go salió el 20. En el medio hubo seis días sin un solo commit de la migración, así que fueron **ocho días con trabajo**:

| Día | Qué pasó |
|---|---|
| 7 | Primer prototipo |
| 8 al 10 | El grueso de los comandos |
| 12 | Más comandos |
| 18 | Vuelvo a arrancar después de cinco días |
| 19 | Decido dejar sólo Go y se borra el shell |
| 20 | Se corrigen las últimas fallas y se publica |

Los tests vinieron después, entre la noche del 29 y la mañana del 30: otras 33.400 líneas de shell que se fueron, reemplazadas por unas 21.400 en Go.

## Qué modelos usé

- **Opus 5.5**, orquestador, con razonamiento alto.
- **Grok 4.7**, implementador de buena parte del código. Fue variando entre razonamiento alto y extra alto, y entre la velocidad normal y la rápida.
- **Opus 5.6**, para pasar los tests, con razonamiento alto.

## Migrar sin apagar nada

Lo primero que hice fue un programa en Go que resolvía los casos que conocía y, ante cualquier cosa rara, le pasaba el pedido al shell de siempre. La condición era decidirlo **antes de escribir nada**. Si Go ya había movido la review al commit siguiente y después llamaba al shell, la movía dos veces.

Para saber si los dos hacían lo mismo, cada caso corría con el shell y con Go en repositorios iguales. Se comparaba todo lo que quedaba: la salida, los errores, el código de salida, la configuración de Git, las ramas y los archivos. En Windows y en Linux.

Eso permitió ir comando por comando, con la herramienta funcionando todo el tiempo.

## Lo que se rompió

**Los argumentos cambiaban solos.** Cuando Go lanzaba el shell de Git para Windows, éste reinterpretaba lo que recibía. `origin/x@{0}` llegaba como `origin/x@0`, y un `*` llegaba convertido en la lista de archivos de la carpeta. Las comparaciones no lo habían visto porque ningún caso usaba esos caracteres.

**`010` no siempre es diez.** En un lugar se leía en base ocho y en otro en base diez.

**Se perdieron los colores.** El resumen de cambios salía sin colores y con otro ancho, porque Git detecta si le escribe a una terminal o a otro programa. Comparar los textos no alcanzaba para darse cuenta: había que mirarlo.

**Los tests que simulaban fallas dejaron de simularlas.** Muchos ponían un `mv` o un `git` falso para ver qué pasaba si algo salía mal. Go mueve los archivos por su cuenta, sin llamar a `mv`, y en Windows ni siquiera veía ese `git` falso. Eran justo los tests que cuidan que no pierdas un comentario, así que hubo que darles otra forma de provocar la falla.

**Mantener los dos era cada vez más raro.** Llegó a haber unos 470 motivos distintos por los que Go podía volver al shell. El 19 decidí terminar con eso: o lo hacía Go, o dejaba de existir. Esa noche se borraron 31.570 líneas de una vez.

## El resultado

Un cambio de 50 archivos y 13 commits, en Windows. Cada número es la mediana de siete corridas:

| Comando | Shell | Go | Mejora |
|---|--:|--:|--:|
| `start` | 11,7 s | 1,9 s | 6,2× |
| `next` | 1,4 s | 0,2 s | 7,0× |
| `save` | 7,4 s | 2,8 s | 2,7× |
| `continue` | 7,1 s | 1,4 s | 5,1× |
| `finish` | 7,1 s | 1,5 s | 4,6× |

## Los tests también eran shell

Con la herramienta ya publicada me quedaba una duda: si los tests seguían siendo igual de buenos. Una migración así puede pasar todos los tests y haber perdido algo que nadie probaba.

Lo que más sirvió fue hacer fallar cada llamada a Git, una por vez, en los comandos que escriben. Ahí aparecieron errores reales. Uno de los tests, además, venía tapando una review trabada: después de la falla limpiaba todo a mano, cosa que un usuario no iba a hacer.

## El tamaño

Entre la herramienta y sus tests fueron unas 50.000 líneas de shell. El repositorio entero, con las extensiones para los IDE, rondaba las 160.000.
