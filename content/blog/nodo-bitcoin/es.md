---
title: Un nodo de Bitcoin en una tablet de 2014
slug: nodo-de-bitcoin-en-una-tablet
date: 2026-09-23
topic: Nodo Bitcoin
summary: Una LG con menos de 1 GB de RAM que valida toda la cadena. Hubo que cambiarle el sistema, sincronizar en otro lado y pelear por cada mega.
image: /assets/blog/nodo-bitcoin-es.png
imageAlt: La tablet con el panel del nodo activo y el texto «886 MB de RAM»
project: https://github.com/EzeVillo/lg-v480-bitcoin-node
---
Tenía una LG G Pad 8.0 de 2014 sin uso y quería saber si podía correr un nodo de Bitcoin. Un nodo comprueba por su cuenta que cada bloque cumpla las reglas, sin confiar en nadie. No da plata.

La tablet tiene 886 MB de RAM utilizables. La microSD, que yo creía de 64 GB, resultó ser de 32. La cadena completa ocupa cientos de gigas, así que el nodo tenía que ser *podado*: valida todo, pero sólo guarda los últimos bloques.

Empecé el 19 de septiembre a la medianoche. El 21 a la noche ya tenía la cadena completa, y el 22 y el 23 se fueron en que no se cayera.

## Cambiarle el sistema

Bitcoin Core no arrancaba en Android 5. Había que instalar LineageOS 14.1, y para eso primero había que **volver atrás**, a Android 4.4.

La herramienta de LG para hacerlo es de 2014 y en Windows 11 se negaba a funcionar. Decía que faltaba un componente que estaba instalado. La causa real era absurda: buscaba en Windows una clave del tema visual que ya no existe. Con eso corregido, escribió el sistema y se colgó al cerrarse. Hubo que leer el registro para confirmar que había terminado bien.

Antes de borrar nada se guardó una copia de las particiones originales. Es la parte aburrida que te salva si algo sale mal.

## El Wi-Fi que no volvía

A las cuatro de la mañana el nodo ya arrancaba solo, salvo por un detalle: después de reiniciar, la tablet recordaba la red pero no se conectaba hasta que tocaras «Conectar».

Era un error de esa versión de LineageOS. Un script de inicio no sirvió, porque el sistema lo bloqueaba. La solución fue una aplicación propia que hace ese toque por vos y vigila la conexión. Esa app después terminó siendo el panel.

## Sincronizar en otro lado

Para confiar en el presente, un nodo tiene que revisar toda la historia desde 2009. La tablet iba por el 2,8 % cuando decidí hacerlo en la computadora y pasarlo.

Se puede: los datos de Bitcoin Core son iguales en las dos. La PC tardó cerca de un día. Al principio le di 10 GB de memoria y quedó inusable, con medio giga libre, así que lo bajé a 6.

Después venía copiar 19,5 GB a la microSD. Tras 84 minutos de escritura, **el lector de tarjetas desapareció**. Windows ya no lo reconocía, ni en otro puerto ni reiniciando.

La prueba que lo aclaró fue poner la tarjeta directamente en la tablet: estaba todo. El que fallaba era el lector. Los 573 archivos se verificaron uno por uno desde la tablet, y el nodo arrancó con la cadena completa.

## Android mata al nodo

El 22 a la noche estaba preparando un post para X con la foto del panel, y justo el nodo se reinició. Android había matado a Bitcoin Core por falta de memoria.

Yo había ayudado: un rato antes había subido de 20 a 64 MB el límite de memoria para transacciones pendientes.

A partir de ahí fue juntar megas:

- **La configuración.** El límite volvió a 20 MB, la caché bajó de 64 a 32 y las conexiones quedaron en 12 como máximo.
- **El panel.** Era una página web dentro de una app y usaba unos 60 MB. Se rehízo como pantalla nativa y quedó entre 9 y 12.
- **Los datos del panel.** Cada consulta lanzaba un montón de procesos. En dos rondas de mejoras, bajó de 1,4 segundos a menos de medio.
- **Android.** Se desactivaron más de 25 componentes, y después también el escritorio y el teclado. La mayoría liberó poco, porque ni siquiera estaban en memoria.

Cada prueba era lenta. Al arrancar, Bitcoin Core vuelve a revisar los últimos seis bloques, y en esa tablet eso lleva unos 12 minutos.

## La batería

Iba a quedar enchufada siempre, y una batería vieja al 100 % todo el día no es buena idea. Un programa chiquito en C corta la carga al llegar al 70 % y la vuelve a habilitar en el 50 %.

## Contra los requisitos oficiales

Bitcoin.org publica [los requisitos de Bitcoin Core](https://bitcoin.org/en/bitcoin-core/features/requirements). Comparo con dos: el mínimo absoluto, con la configuración recortada, y el recomendado.

| | La tablet | Mínimo | Recomendado |
|---|---|---|---|
| RAM | 886 MB | 256 MB | 2 GB |
| Disco | 32 GB | 7 GB | 750 GB |
| Procesador | ARM de 1,2 GHz | Casi cualquier ARM | ARM de más de 1 GHz |

En los papeles, la tablet pasa el mínimo con margen. En la práctica, los 886 MB también son para Android, Tor y el panel, y Android ni figura entre los sistemas: piden Windows, macOS o Linux.

El mínimo de disco quedó corto: mi nodo podado ocupaba 19,5 GB. Los bloques son sólo 3; casi todo el resto es la lista de monedas sin gastar, que no se puede podar. Para que ande cómodo, además, [piden un disco de 100 MB/s](https://bitcoin.org/en/full-node#minimum-requirements). La copia a la microSD había ido a unos 4.

Para Tor no encontré un mínimo que sirva de comparación. El proyecto pide [512 MB de RAM](https://community.torproject.org/relay/relays-requirements/), pero para los servidores que mueven tráfico de otros, y la tablet sólo lo usa para sus propias conexiones. Tampoco encontré un requisito oficial para los dos juntos.

## Cómo quedó

El nodo se conecta por Tor, arranca solo y muestra su estado en la pantalla. El 6 de octubre llevaba 12 días sin parar, con la RAM cerca del 75 %.

En noviembre actualicé Bitcoin Core, y hubo que apagarle una función nueva que abría ocho hilos de lectura. De paso corregí el panel, que a veces decía «Iniciando Bitcoin Core» cuando el nodo llevaba semanas prendido: tomaba cualquier demora en responder como un arranque.

Quería saber si una tablet de 2014 podía correr un nodo de Bitcoin. Puede. La historia desde 2009 la revisó la computadora, pero desde entonces cada bloque nuevo lo comprueba la tablet.
