# Web de barsa

- **Editar:** entra en https://app.pagescms.org y abre este proyecto. Al guardar, la web se publica sola.
- **Orden:** la exposición con la fecha de inicio más reciente es Upcoming. El resto son Past.
- **Colores:** rojo y azul se alternan según la posición.
- **Publicación:** Cloudflare Workers (`wrangler.jsonc`), comando `npm run build`, carpeta `dist`.
- **Fotos de Webflow:** la acción "Importar fotos de Webflow" las copia a `fotos/`. Solo hace falta una vez.
