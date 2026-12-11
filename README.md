# Condomínio Vereda

Maquete interativa construída a partir da vista superior fornecida. O nome Vereda, as alturas, as fachadas e a disposição detalhada dos interiores são decisões da visualização. O arquivo de referência está em `assets/implantacao.jpg`.

## Abrir

Abra o arquivo **Condominio-Vereda.html** em um navegador com WebGL. Ele inclui código, imagem de referência, fontes, texturas e biblioteca 3D. Também funciona sem conexão à internet.

Na versão editável, execute `npm start` e abra [localhost:4173](http://127.0.0.1:4173). O comando `npm run artefato` regenera o HTML autônomo. Todos os arquivos necessários estão incluídos.

## Explorar

- A maquete ocupa a tela. **Menu**, no canto superior, abre os modos de exploração, enquadramentos, pavimentos e a planta de referência.
- **Maquete 3D**. Arraste para girar. Segure a roda do mouse e arraste, deslize com dois dedos ou ative **Mover** para deslocar a vista. Use a roda, pinça ou + e − para dar zoom. No teclado, Shift + setas desloca a vista. Selecione Completo, Térreo, 1º ou 2º andar. Os botões de enquadramento recentralizam as áreas principais.
- **Tour virtual**. Escolha um ponto no exterior ou em um dos blocos. Use WASD ou os controles do quadro para caminhar. Arraste para olhar ao redor. Use os pontos de visita para mudar de pavimento ou caminhe pelas escadas a partir de **Escada do hall**.
- **Planta de referência**. O botão no cabeçalho abre a imagem original para comparação.

## Comparar e conferir a implantação

Na maquete, use **Vista superior**. Em **Planta de referência**, ative **Sobrepor traçado** para inspecionar os contornos usados no modelo sobre a imagem original.

O módulo `implantacao.js` conserva as coordenadas em pixels da vista superior de 736 × 573. O módulo `site-surfaces.js` recorta os pisos pelas bordas do deck, da água, dos edifícios e das áreas esportivas. A calçada curva passa entre campo e quadra. A calçada pública e o muro compartilham o alinhamento do perímetro.

O pátio norte é elevado em relação ao deck e o campo é rebaixado. O modelo inclui patamares junto ao muro, uma rampa entre o Bloco Pátio e o deck e uma travessia elevada sobre a lâmina do pavilhão. As linhas de gol e as traves compartilham as mesmas coordenadas. As marcações da quadra incluem os três esportes, com cestas de basquete, traves e linhas de tênis.

As bases de árvores, arbustos e postes usam os limites dos canteiros do modelo. Os bancos externos são orientados pelas bordas dos passeios. As posições finais e as cotas de escadas foram ajustadas para a circulação virtual.

Os novos canteiros acompanham os passeios e foram posicionados nas áreas plantadas livres de bancos. A maquete e o tour compartilham a renderização em tempo real com iluminação de ambiente HDR, sombras suavizadas e reflexos animados na água.

As alturas, profundidades e interiores são estimados, pois a referência é uma vista superior sem cotas ou cortes. O zoom pode chegar a 24× na visão geral.

## Editar

`scene.js` cria a geometria compartilhada pela maquete, cortes e tour. A projeção usa o plano da imagem como referência e uma escala aproximada. `app.js` controla câmera, zoom, navegação e interface. Ajuste o tema em `styles.css`.

Three.js e polygon-clipping usam a licença MIT. As fontes usam SIL OFL. As texturas fotográficas e o HDR vêm da Poly Haven, sob CC0. Os créditos e licenças estão junto aos respectivos arquivos em `assets`.

`npm run build` gera o site estático em `dist`, que é o diretório publicado pela Vercel.
