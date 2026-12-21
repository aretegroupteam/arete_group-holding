# Arete Group

Site institucional em português com seis ambientes 3D e acesso às verticais Academy, Gestão, Obras e Wealth.

## Executar localmente

Na raiz do repositório, execute `python3 -m http.server 8080` e abra http://localhost:8080. Os módulos JavaScript precisam de um servidor HTTP.

## Publicar

Use hospedagem estática com a raiz do repositório como diretório de publicação. Não há etapa de compilação. O Three.js e o Reflector estão incluídos sob a licença em three-LICENSE.txt.

## Editar

- `site.js` contém as verticais, os links e o guia de escolha.
- `art.js` controla os ambientes, a câmera e as interações 3D.
- `index.html` e `style.css` definem o conteúdo e a apresentação.
