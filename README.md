# TRCodara PDV (PWA)

Sistema de caixa/PDV e gestão que roda no navegador e pode ser instalado como app.

## Publicar no GitHub Pages
1. Crie um repositório e envie TODOS os arquivos desta pasta (inclusive `vendor/`).
2. Settings > Pages > Source: `main` / `(root)` > Save.
3. Abra `https://SEU-USUARIO.github.io/NOME-DO-REPO/` (HTTPS é obrigatório para instalar).
4. No Chrome aparece o ícone de instalar na barra de endereço (no celular: menu > Instalar app).

## Atualizações
Ao alterar qualquer arquivo, aumente a versão em `sw.js` (`trcodara-pdv-v2` -> `v3`)
para os clientes receberem a atualização.

## Estrutura
index.html, style.css, app.js, manifest.json, sw.js, icon-192.png, icon-512.png, vendor/chart.umd.js (Chart.js local, para funcionar offline)
