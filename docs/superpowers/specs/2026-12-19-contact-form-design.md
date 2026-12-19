# Formulario de contacto adentro del locker

## Por qué

Contacto solo ofrece un link `mailto:` y un botón para copiar el email. A quien no tiene un programa de correo configurado, el link no le sirve. Max quiere que la gente le pueda escribir desde la página y que el mensaje le llegue a su email.

## Lo que se eligió

- **Función propia** en Vercel que manda el mail con Resend. Se descartó un servicio externo (Web3Forms, Formspree): es más rápido, pero los mensajes pasan por un tercero y se controlan menos los errores y el spam.
- **Tres campos:** nombre, email y mensaje. Los tres son obligatorios.
- **Va adentro del locker** de Contacto. La puerta se abre al llegar a la sección. Al enviar, se cierra y la pantalla dice `MENSAJE ENVIADO`. Desde la puerta se puede escribir otro.
- **El email sigue a la vista,** con su botón para copiarlo, porque mucha gente prefiere escribir desde su casilla.

## Cómo se comporta

| Situación | Qué pasa |
|---|---|
| Falta un campo, el email no es válido o el texto es muy largo | El error aparece debajo del campo y el foco va al primero que falló |
| Enviando | El botón lo dice y no se puede enviar dos veces |
| Enviado | La puerta se cierra, se agradece por el nombre y se muestra a qué email va la respuesta |
| Falla el envío, por la razón que sea | No se borra nada. Aparece un aviso con un link que abre el correo con el mensaje ya escrito |

Límites: nombre 100 caracteres, email 254, mensaje 4000.

## La función (`POST /api/contact`)

- Vuelve a validar todo con las mismas reglas que la página (`src/lib/contact.ts`).
- Acepta solo JSON: un formulario de otro sitio no puede usarla sin permiso del navegador.
- Manda texto plano, sin HTML, a `SITE.email`. El email de la persona va en `reply_to`, así "Responder" le contesta a ella.
- La clave vive en `RESEND_API_KEY`, en Vercel. Nunca llega al navegador ni al repo. Sin la clave responde 503 y la página ofrece el email.
- No guarda mensajes ni los escribe en los registros.

## Spam

- **Campo trampa** invisible. Si viene lleno, la función responde con error en vez de fingir que envió: si un autocompletado lo llenó por accidente, la persona se entera y puede escribir por email.
- **Límite de envíos** con una regla del firewall de Vercel. El plan gratis incluye una.
- Sin captcha.

## Lo que depende de Max

1. Crear la cuenta de Resend **con maxcocito@gmail.com**. Sin dominio propio, Resend solo deja enviar a la casilla de la cuenta. El plan gratis permite 100 mails por día y 3000 por mes.
2. Cargar `RESEND_API_KEY` en Vercel.
3. Crear la regla de límite en el firewall.

## Fuera de alcance

- Videos en los proyectos y premios con fotos (etapas 2 y 3).
- Mail automático de confirmación a quien escribe: necesita un dominio propio.
