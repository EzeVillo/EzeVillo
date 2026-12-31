---
title: Convertí una tablet vieja en un monitor táctil
slug: tablet-como-monitor-tactil
date: 2026-12-31
topic: Glitch
summary: Por cable, a 30 cuadros por segundo y con el dedo como mouse. Lo más difícil fue un cuelgue que dependía del tamaño exacto de los datos.
image: /assets/blog/tablet-monitor.jpg
imageAlt: El escritorio con dos monitores y, debajo, la tablet como tercera pantalla, con el anotador de Truco a 3 y la barra de tareas de Windows
project: https://github.com/EzeVillo/glitch
---
Glitch es una mascota que vive en una LG G Pad 7.0 de 2014, al lado de mi computadora. Me avisa cuándo un agente de IA terminó o necesita permiso para algo.

La tablet tiene una pantalla de 7 pulgadas, un procesador de cuatro núcleos a 1,2 GHz, 878 MB de RAM utilizables y Android 5.

El 30 de diciembre, a las 23:56, decidí que también fuera un monitor extra. Quince minutos después ya mostraba una parte de mi pantalla. A la 1:08 funcionaba con el dedo, y a la 1:25 había reiniciado la computadora y seguía andando.

## Cómo funciona

1. Un driver le hace creer a Windows que hay un monitor más, de 1280 × 800, la resolución de la tablet.
2. La placa de video captura esa pantalla y la comprime.
3. El video viaja por el cable USB y la tablet lo dibuja.
4. Los toques vuelven por el mismo cable y Windows los recibe como si fuera una pantalla táctil.

El driver es [Virtual Display Driver](https://github.com/VirtualDrivers/Virtual-Display-Driver), un proyecto abierto. Lo demás está en Glitch.

## Tenía que ser por cable

Había dos opciones para mandar el video:

- **Por Wi-Fi**, como ya funcionaba Glitch. A principios de diciembre la conexión por USB se cortaba y lo había pasado a la red.
- **Por el cable**, que ya estaba enchufado para cargar la tablet. Así el video no depende de la red.

Elegí el cable. Windows mostraba los archivos de la tablet sin problema, así que el cable andaba. Lo que fallaba eran dos cosas:

- **La computadora no la encontraba.** `adb`, el programa que habla con Android, en su versión nueva no se entiende con el driver de LG de 2014. Tiene una opción de compatibilidad que lo resuelve.
- **La conexión se caía.** Una consulta inofensiva, pedir la lista de conexiones abiertas, tumba el servicio en ese Android. La solución fue no hacerla nunca.

## El cuelgue de los 512 bytes

Con la imagen quieta andaba perfecto. Cuando agregué el toque y empezó a haber movimiento, el video se trababa.

El USB manda los datos en paquetes de 512 bytes. El que recibe sabe que un envío terminó cuando llega un paquete más corto. Si el envío mide **justo un múltiplo de 512**, no hay paquete corto, y la tablet se queda esperando algo que nunca llega.

Como el tamaño de cada cuadro de video cambia todo el tiempo, tarde o temprano alguno caía justo. Para confirmarlo se forzaron envíos de ese tamaño, y se colgó tres de tres.

El arreglo es agregar unos bytes de relleno para que ninguno mida eso. El primer intento lo resolvió a medias: dejó de colgarse, pero cayó a 14 cuadros por segundo. Hubo que ajustar también cuántos datos podían estar en camino a la vez.

Quedó en **30 cuadros por segundo**, con unos 27 milisegundos entre que la computadora manda la imagen y la tablet la dibuja. Ese número no incluye la captura.

## Usarlo con el dedo

| En la tablet | En Windows |
|---|---|
| Un toque | Clic |
| Deslizar | Desplazar |
| Mantener apretado | Clic derecho |
| Dos dedos | Zoom |
| Tres dedos, un segundo | Apagar el monitor |

Hay un límite que puso Windows: no se pueden tocar así las ventanas abiertas como administrador.

## Los detalles que aparecen al usarlo

**Si desconecto el cable, el monitor se va al instante.** Si no, las ventanas quedan en una pantalla que ya no existe.

**Mientras es monitor, Glitch no pregunta nada.** Si la estoy usando así, es porque estoy en la computadora. Sólo hace los sonidos.

**Si bloqueo la PC, vuelve Glitch.** Al principio no lo hacía hasta que apretabas Enter. La pantalla de bloqueo que muestra la hora todavía cuenta como tu escritorio, y hubo que preguntarle a Windows de otra manera.

**Ahora todo va por el cable**, también los avisos y los permisos. Si se desconecta, sigue por Wi-Fi. En la prueba tardó menos de medio segundo en cambiar.
