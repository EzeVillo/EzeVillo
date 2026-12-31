---
title: Rompí con matemática mi propia variante del truco argentino
slug: truco-y-nash
date: 2026-12-28
topic: Truco a 3
summary: Inventamos una variante con amigos y había jugadas demasiado buenas. Quise saber cuál era la forma correcta de jugar.
image: /assets/blog/truco-nash-es.png
imageAlt: Tres cartas de truco y el resultado: 52,6 % si sos mano
project: https://truco.ezevillo.com/
---
Con amigos jugamos una variante del truco argentino en la que gana el que llega a **3 puntos justos**. Si te pasás, perdés. Con esa sola regla cambia todo: a veces no querés ganar un envido, y a veces lo cantás para que el otro se pase.

Jugando empecé a notar jugadas muy rotas. Por ejemplo, si van 2 a 2 y sos mano, podés elegir cómo definir según tus cartas. Con buen tanto cantás falta envido y lo ganás. Con poco tanto cantás envido, lo gana el otro y se pasa.

Mi pregunta era si se podía encontrar la forma correcta de jugar **todo**. No sabía que eso ya tenía nombre: equilibrio de Nash.

## Qué es un equilibrio de Nash

Es una manera de jugar a la que nadie le puede sacar ventaja a la larga, aunque sepa exactamente cómo jugás. Podés perder una partida por las cartas. Pero si se reparten quién empieza siendo mano, el otro no debería ganarte más de la mitad de las veces.

No sirve probar todas las jugadas como en el ajedrez, porque no ves las cartas del rival. La respuesta suele ser una mezcla: con estas cartas, cantá truco algunas veces y callate las otras. Si hicieras siempre lo mismo, te leerían.

El programa usa una técnica de los solvers de póker. Juega millones de rondas contra sí mismo y, en cada decisión, anota cuánto se arrepiente de no haber hecho otra cosa. La próxima vez hace más seguido eso de lo que más se arrepintió.

Como en cada ronda alguien suma, el marcador siempre avanza. Entonces se resuelven los nueve marcadores de atrás para adelante: primero el 2 a 2, al final el 0 a 0.

## El primer intento no alcanzó

La primera versión es de julio. El 2 a 2 no era problema, porque ese caso se puede calcular exacto: el mano gana el **75,04 %**. Los demás no terminaban de cerrar, ni con corridas de 12 horas. El límite era la memoria de mi computadora, y lo dejé ahí.

Lo retomé el 27 de diciembre, con otro enfoque para la memoria.

## El medidor hacía trampa

Para saber si la solución es buena, un rival la conoce entera y trata de ganarle. Cuanto menos le saca, mejor. Ese número daba mal desde julio, incluso en el 2 a 2, donde tenía la respuesta exacta.

El problema era el rival: **estaba viendo las cartas ocultas**. Claro que ganaba. Hubo que rehacerlo para que jugara sólo con lo que se ve en la mesa.

De paso, cada situación pasó de ocupar unos 250 bytes a unos 60, y las que sólo se diferenciaban en algo que ya no importa empezaron a compartir lugar.

## El 2 a 0 no cerraba

Esa misma noche corrieron los nueve marcadores. Casi todos dieron bien. El 2 a 0 no.

Según el solver, con 2 a 0 arriba el mano ganaba cerca del 31 %. No me cerraba, y todavía no se podía confiar en ese número: venía justo del marcador que no había terminado de cerrar.

Liberé memoria para darle casi el doble. Mejoró, pero la tabla se volvió a llenar. En mi computadora no había mucha más para sumar.

Entonces cambié el enfoque: usar los propios resultados para ir descartando lo que ya no servía. Eso lo destrabó. De 75 millones de situaciones guardadas en uno de los marcadores, sólo 3 millones se habían visitado veinte veces o más. El resto eran jugadas a las que nadie llega jugando bien. El programa empezó a explorar menos lo que venía dando mal y a borrar lo que nadie alcanza:

| El 2 a 0 | Memoria | Ventaja que le sacaba el rival |
|---|--:|--:|
| Primera corrida | 2,5 GB | 0,171 |
| Con el doble de lugar | 5 GB | 0,111 |
| Descartando lo que no sirve | 1 GB | 0,058 |

La corrida final de los nueve marcadores tardó unos 35 minutos. El 2 a 0 bajó a 0,02 y los otros ocho, a 0,006 o menos. El 31 % del principio terminó en 32,6 %: el número estaba cerca, pero en ese momento no había cómo saberlo.

## Qué dice la solución

Probabilidad de que gane el que es mano, si los dos juegan bien:

| | Pie en 0 | Pie en 1 | Pie en 2 |
|---|--:|--:|--:|
| **Mano en 0** | 52,6 % | 50,6 % | 33,7 % |
| **Mano en 1** | 50,6 % | 37,7 % | 52,2 % |
| **Mano en 2** | 32,6 % | 49,4 % | 75,0 % |

- **Ir ganando puede ser malo.** Con 2 a 0 arriba ganás el 33 % si sos mano y el 66 % si sos pie.
- **En 1 a 1 conviene ser pie.**
- **A veces conviene irse al mazo**, incluso en la primera ronda.

Varias de las jugadas rotas ya las había descubierto jugando. Otras no. Si voy 2 a 1 arriba y soy mano, yo casi nunca cantaba real envido. El solver lo canta casi siempre, hasta con 26.

## Le gano a los bots más que él

Mi juego ya tenía una campaña contra 100 bots, y yo gano el 95 % de las partidas. Simulé lo mismo con el solver: **ganó el 87,8 %**.

Al principio parece que algo está mal, pero tiene sentido. El solver juega para que nadie le pueda ganar, y no intenta aprovecharse de los errores de un rival en particular. Yo a esos bots ya les encontré las mañas.

## Meterlo en el juego

La solución completa son 26,1 millones de situaciones en un archivo de 184 MB. Mi servidor tiene 512 MB de memoria en total, así que el juego la lee del disco en cada jugada en vez de cargarla. Tampoco entraba en GitHub, que rechaza archivos de más de 100 MB, y se descarga aparte al publicar.

Ahora cada bot consulta al solver en una parte de sus decisiones. El puesto 100 de la campaña juega como antes y el 1 juega como el solver. Si querés enfrentarlo, es «El Nash de Espadas». Está publicado desde el 29 de diciembre.

## La letra chica

Es una aproximación. El rival que usé para medir es bueno, pero uno mejor podría encontrarle algo más. Sólo el 2 a 2 está resuelto de forma exacta.
