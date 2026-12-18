# Liderómetro VIDA · CUVICO

Test de Liderazgo VIDA desde el celular, con reporte descargable en PDF y panel de resultados globales para CUVICO.

- **Participantes:** `https://TU-SITIO.netlify.app/?e=CODIGO` (o el QR de cada empresa)
- **Panel CUVICO:** `https://TU-SITIO.netlify.app/panel.html` (con PIN)

## Publicar (mismo camino que el Valorómetro)

1. **GitHub:** crea un repositorio nuevo (por ejemplo `liderometro-vida`). Usa *Add file → Upload files* y arrastra **todo el contenido** de esta carpeta: `public`, `netlify`, `netlify.toml`, `package.json` y este README. Confirma con *Commit changes*.
2. **Netlify:** *Add new site → Import an existing project → GitHub* y elige el repositorio. No cambies nada de la configuración de build: la toma de `netlify.toml`.
3. **PIN del panel:** en Netlify, *Site configuration → Environment variables → Add a variable*. Nombre `PANEL_PIN`, valor el PIN que quieras. Después ve a *Deploys → Trigger deploy → Deploy site* para que lo tome.
4. **Nombre del sitio:** en *Site configuration → Change site name* puedes poner, por ejemplo, `liderometro-vida-cuvico`.
5. **Insignia de Netlify:** si aparece "Powered by Netlify" en la esquina, se desactiva en *Site configuration → General*.

Los datos se guardan en Netlify Blobs, que se activa solo. No hay que instalar nada en tu computador.

## Antes de la convención

1. Entra a `/panel.html` con el PIN.
2. En **Empresas y links**, crea la empresa "Convención CUVICO".
3. Toca **QR** y proyéctalo. Los Inspiradores lo completan desde el celular.
4. En **Resultados**, filtra por la empresa para ver al grupo (los resultados se muestran desde 5 respuestas). La matriz muestra a cada Inspirador como un punto.
5. Después de la convención puedes **Borrar respuestas** de esa empresa si no quieres que entren en la Referencia CUVICO.

## Cómo funciona

- **Datos de clasificación:** liderazgo formal sí/no, nivel y tamaño de equipo (solo con cargo), años liderando y país. Sin nombre ni correo.
- **42 afirmaciones** (unos 8 minutos), escala de 1 a 7, en dos versiones (con cargo y sin cargo): 36 de los 12 subejes del modelo VIDA (3 por subeje, 17 invertidas) y 6 de *Las culturas que nos habitan*.
- **Cálculo (criterio CUVICO):** % = promedio / 7 × 100. Fortaleza ≥ 85, Zona media 58 a 84,9, Riesgo < 58. Ítems invertidos: 8 − respuesta. Índice VIDA = promedio de los 4 cuadrantes.
- **Perfil:** cuadrante dominante. Si los cuatro están a menos de 5 puntos, "Líder VIDA en equilibrio".
- **Culturas que nos habitan:** intensidad de 0 a 100; desde 50 su sombra podría estar operando.
- **Dieta de Liderazgo:** dos prácticas para los dos subejes más bajos y una para potenciar el más alto, más dos preguntas para pedir feedback.
- **La cultura que está creando:** matriz VIDA con dos ejes que se suman. Cuidar a las personas = promedio de V e I; Hacer que las cosas pasen = promedio de D y A. Corte en 70%: Cultura VIDA, de la presión, de la comodidad y del día a día.
- **Referencia CUVICO y percentil:** preparados en el código pero apagados en el reporte hasta que haya datos suficientes.
- **Código personal** (VIDA-XXXX): permite volver a abrir el reporte y medirse de nuevo.

El texto del instrumento y la Dieta está en `public/js/instrumento.js`. También se ve completo en el panel, pestaña **Instrumento**, y sale en la hoja "Instrumento" del Excel.
