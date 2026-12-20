# GestCor · site de apresentação

Página única que apresenta o [GestCor](https://projeto-saas-44z9.onrender.com/login/), sistema de vendas, estoque e
caderneta da CorsariosCode. HTML, CSS e JavaScript puros, sem build.

- `index.html`: o conteúdo (funcionalidades, preços, dúvidas, contato).
- `estilos.css`: o visual, com as cores e fontes do sistema.
- `site.js`: as demonstrações da página (nada sai do navegador de quem visita).
- `img/` e `video/`: telas de uma loja de demonstração (dados inventados), logo e a imagem de compartilhamento.
- `fontes/`: Bricolage Grotesque, Figtree e Caveat (SIL Open Font License, ver `fontes/LICENCAS.txt`).
- `vercel.json`: cabeçalhos de segurança e cache.

## Publicar

Na Vercel: **Add New → Project → Import** este repositório, Framework **Other**, sem comando de build e com a pasta raiz
como saída. Cada push na `main` publica sozinho.

## Atualizar preços ou contatos

Tudo está no `index.html` (procure por `R$` ou `wa.me`). Se o endereço publicado mudar, troque também `og:url` e
`og:image`, que precisam do endereço completo para a prévia do link no WhatsApp.
