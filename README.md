# Arete Group

Site institucional em português com oito seções, incluindo seis ambientes 3D e acesso às verticais Academy, Tech, Obras e Wealth.

## Executar localmente

Na raiz do repositório, execute `python3 -m http.server 8080` e abra http://localhost:8080. Os módulos JavaScript precisam de um servidor HTTP.

## Publicar

Use hospedagem estática com a raiz do repositório como diretório de publicação. Não há etapa de compilação. O Three.js e o Reflector estão incluídos sob a licença em three-LICENSE.txt.

## Editar

- `site.js` contém as verticais, os links e o guia de escolha.
- `studio.js` define os serviços, os projetos e os links de orçamento. As imagens ficam em `portfolio/`.
- `art.js` controla os ambientes, a câmera e as interações 3D.
- `index.html` e `style.css` definem o conteúdo e a apresentação.

## Arete — The Digital Universe

A maquete é a porta de entrada para as quatro verticais. Clique nos emblemas ou nos nomes, use a galeria ou abra o menu Plataformas. O botão de pausa interrompe o movimento automático. O site respeita a preferência de movimento reduzido do sistema.

O Three.js renderiza os emblemas metálicos, os edifícios das visitas individuais e seus reflexos. A vertical Tech mantém o destino do sistema de gestão comercial. A linha do tempo de GSAP e ScrollTrigger em `site.js` controla a câmera de `art.js`. Os cenários de `exhibits.js` são carregados na primeira visita individual. Sem WebGL, os links e textos permanecem disponíveis. As prévias são ilustrativas.

GSAP e ScrollTrigger 3.13.0 são distribuídos localmente com seus avisos de licença nos arquivos minificados.
