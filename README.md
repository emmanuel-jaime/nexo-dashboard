# Nexo Dashboard

Panel de seguimiento de proyectos de IA y software de Emmanuel Jaime. Permite consultar y comparar runs, registrar hallazgos y correcciones, seguir pruebas de regresión y revisar criterios de aprobación.

## Uso local

Con Node.js 22.12 o superior, ejecutá `npm install` y luego `npm run dev`. Para generar la versión estática ejecutá `npm run build` y revisala con `npm run preview`.

## Datos y alcance

La demo incluye una selección de estados históricos de AgentOS, StockFlow2 y Cartera financiera al 14 de diciembre de 2026. Los conteos corresponden solo a esa selección. Cada visitante puede probar los formularios en su navegador. Los cambios se guardan en localStorage bajo la clave `nexo-demo-v1` y solo afectan esa copia local.

La demo está aislada del panel de gestión privado. Para actualizar el resumen público, editá `data.js` y revisá los datos antes de publicar. Una ejecución finalizada puede tener auditorías o validaciones pendientes.
