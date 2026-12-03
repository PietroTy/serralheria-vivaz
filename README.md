# Serralheria Vivaz

Landing page da Serralheria Vivaz, publicada pelo GitHub Pages (branch `main`, raiz) em https://serralheriavivaz.com.br.

- Página estática, sem build: `index.html`, `style.css`, `script.js`.
- Imagens otimizadas em `assets/img` (fotos) e `assets/logo` (logos recortados, versão clara pro fundo escuro, favicon).
- Material original da cliente (zip do Drive da Mari, 03/12/2026) em `material/`, fora do git (`.gitignore`):
  fotos (as .heif/.heic foram convertidas pra .jpg ao lado) e a identidade visual (logos, paleta, fontes).
- Identidade: cinza-escuro #1B1B1B, azul dark #061C62, azul #0C3873, verde-limão #C1FF72, branco neve #FDFAF5;
  fontes Poppins (títulos) e Inter (texto). Telegraf ficou de fora (não é fonte web gratuita).
- Pra trocar fotos da galeria: pôr o .jpg em `assets/img` e acrescentar na lista `FOTOS` do `script.js`.
- O formulário não tem servidor: monta a mensagem e abre o WhatsApp (11) 96647-4905.
- Domínio: arquivo `CNAME` com `serralheriavivaz.com.br`.
