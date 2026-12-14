# Logo nuevo: estrella con la ligadura MHC

## Por qué

El logo actual es la puerta del locker de LockIT!. Max no quiere que todo lo que lo representa quede encasillado en un solo proyecto. El logo nuevo lo representa a él: sus iniciales (MHC) y tres cosas que le gustan, una estrella (Boca), una telaraña (Spider-Man) y el taladro con espiral (Gurren Lagann), todo fundido en una sola forma.

## Lo que se eligió

- **Silueta:** una estrella de cinco puntas en el naranja del sitio (`#FF8719`), sobre un cuadrado oscuro con esquinas redondeadas (`#0E1014`, radio 14 en 64).
- **Taladro:** cada punta lleva rayas diagonales oscuras, como la espiral de una mecha.
- **MHC:** calado en la estrella (las letras son huecos, no algo pegado encima). Es la ligadura 8: la pata derecha de la M es el palo izquierdo de la H, el palo derecho de la H es el lomo de la C, y los brazos de la C se cierran en diagonal como la punta de una mecha.
- **Telaraña:** chica y fina, un halo alrededor del centro que se ve entre los brazos y a través de las letras.
- **Guiños genéricos:** ninguna forma copia los logos de Spider-Man, Gurren Lagann ni el escudo de Boca.

## Dos versiones

| Uso | Versión |
|---|---|
| Barra de navegación (30 px) y usos grandes | Completa: estrella, rayas, telaraña y MHC |
| Favicon (16 px) y manifest | Sin letras: estrella con las rayas, sobre el mismo cuadrado oscuro |

Max eligió el favicon sin letras porque en 16 px tres letras no se leen.

## Cómo se construye

- **Una sola fuente de la geometría:** `src/lib/logo.ts` exporta los puntos de la estrella, las rayas, la telaraña y los trazos de la ligadura. Como no depende de React, la pueden usar la app y el script.
- **`src/components/Logo.tsx`:** dibuja la versión completa o la sin letras (`variant: 'full' | 'mark'`) a partir de esa geometría. La usa `Nav.tsx` en lugar del SVG inline actual.
- **`scripts/favicon.mjs`** (`npm run favicon`): escribe `public/favicon.svg` con la versión sin letras, desde la misma geometría. El manifest ya apunta a ese archivo.
- **Los colores son del logo, no del tema:** el cuadrado queda oscuro y la estrella naranja en tema claro y oscuro.
- **Accesibilidad:** el SVG de la barra es decorativo (`aria-hidden`), porque el link ya tiene su nombre accesible.

## Fuera de alcance

- PNG para LinkedIn, el CV o redes. Se pueden exportar después desde la misma geometría.
- La imagen `og.jpg`.
- Cambios al resto del sitio: el naranja sigue siendo el acento. DESIGN.md deja de decir que viene del locker.

## Decisiones mías (para revisar)

- El script genera el favicon, en lugar de copiarlo a mano, para que nunca se desincronice.
- Grosores finales: trazo de las letras 2.7 y rayas 1.8 en una grilla de 64, ajustables al probar en 30 px.
