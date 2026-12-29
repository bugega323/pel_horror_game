// Roteiro de workflow: cria um jogo single-file de terror (Granney/Slender) e verifica requisitos.

export const meta = {
  name: 'criar-jogo-entidade',
  description: 'Constrói jogo single-file terror Granney/Slender: entidade bugada vagueando atrás do player, sem passos, som de adrenalina por proximidade, esconderijo, toque = game over',
  phases: [
    { title: 'Construir', detail: 'Escreve o arquivo HTML único do jogo' },
    { title: 'Verificar', detail: 'Audita requisitos e sintaxe do arquivo gerado' },
  ],
};

const ALVO = 'C:\\Users\\User\\claude_convos\\jogo_entidade.html';

const SPEC = `
Objetivo: criar um ÚNICO arquivo HTML (self-contained) em ${ALVO} com um jogo de terror em primeira pessoa, sistema Granney/Slender, tudo em português do Brasil.

ESTACK:
- Three.js via importmap (unpkg.com/three@0.160.0), mesmo padrão do jogo existente em jogo_3d_homem.html. Tudo (CSS, HTML, JS) em um único arquivo. Sem imagens externas, sem áudio externo, sem dependências além do Three.js por CDN.

CONTROLES:
- WASD andar, Shift correr, mouse mirar (Pointer Lock), ESC soltar mouse, E interagir/esconder.
- Tela de início: clique para iniciar (resolvido o bloqueio do AudioContext pelo navegador).

CENARIO:
- Casa pequena fechada: chao, teto, paredes, neblina escura, iluminacao baixa com spotlight de lanterna presa a camera do jogador.
- Moveis: sofa, cama, armario, caixas.
- Pontos de esconderijo: armario (dentro) e debaixo da cama. Perto de cada um aparece dica "E - ESCONDER-SE".
- Objetivo opcional (estilo Granney): coletar 4 fitas VHS espalhadas; apos coletar todas, a porta de saida se abre. Sair pela porta = vitoria. Sobrevivencia enquanto a entidade vagueia.

ENTIDADE (monstro) — o core do pedido:
1. Nasce ATRAS do jogador.
2. Vaga pelo mapa TEMPO TODO: patrulha entre waypoints aleatorios dentro da casa, nunca para de se mexer.
3. Movimento BUGADO/glitchado: trepidacao de posicao, mudancas subitas de velocidade, e a cada ~7-14s acontece um "glitch": teleporte curto (snap) para perto do jogador (sempre atras ou ao lado), piscar de visibilidade, flash de estatica na tela e pico de velocidade.
4. NUNCA emite som de passos. Zero audio de passo em qualquer situacao.
5. Perseguicao: quando o jogador fica perto (< 12u), a entidade acelera e vai na direcao do jogador.

AUDIO (Web Audio API procedural, nenhum arquivo externo):
- Silencio absoluto por padrao. Nenhuma musica/ambiente de terror contínuo.
- Quando a entidade fica perto (< 12u): toca som de adrenalina/terror procedural — drone agudo crescente + batimento cardíaco + zumbido de estatica/glitch. Volume e velocidade aumentam quanto mais perto; para quando ela se afasta.
- Jumpscare/stinger so ao tocar o jogador (game over).
- Proibido: som de passo, som de porta aleatorio, musica ambiente.

HUD:
- Cruzinha central.
- "FITAS: x/4".
- Aviso de proximidade piscando quando entidade perto: "A ENTIDADE ESTA PERTO — CORRE E SE ESCONDE".
- Dica "E - ESCONDER-SE" perto de esconderijos.
- Efeito visual de batimento cardíaco (vignette pulso) quando perto.

ESCONDERIJO:
- E perto de um ponto -> jogador entra (camera fecha dentro do armario/debaixo da cama), controles travados, texto "ESCONDIDO — E para sair".
- Enquanto escondido, a entidade NAO detecta o jogador e perde o interesse (volta a vagar).
- E novamente sai do esconderijo.

GAME OVER:
- Se a entidade tocar o jogador (distancia < 1.0u) -> som jumpscare (sweep de frequencia + estourro de ruido), flash vermelho, tela "GAME OVER — A ENTIDADE TE PEGOU", botao REINICIAR (recarrega pagina).

VITORIA:
- Coletar as 4 fitas e sair pela porta -> tela "VOCÊ ESCAPOU".

CODIGO: limpo, comentado em portugues, um so arquivo HTML.
`;

const BUILD_SCHEMA = {
  type: 'object',
  properties: {
    caminho: { type: 'string', description: 'Caminho do arquivo escrito' },
    linhas: { type: 'number', description: 'Numero de linhas escritas' },
    resumo: { type: 'string', description: 'Resumo do que foi implementado' },
  },
  required: ['caminho', 'linhas', 'resumo'],
};

const VERIFY_SCHEMA = {
  type: 'object',
  properties: {
    syntaxOk: { type: 'boolean' },
    checks: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          requisito: { type: 'string' },
          status: { type: 'string', enum: ['PASS', 'FAIL', 'WARN'] },
          nota: { type: 'string' },
        },
        required: ['id', 'requisito', 'status', 'nota'],
      },
    },
    resumo: { type: 'string' },
  },
  required: ['syntaxOk', 'checks', 'resumo'],
};

phase('Construir');
const build = await agent(
  `Voce e um desenvolvedor de jogos HTML/JS. Escreva o arquivo completo em ${ALVO} de acordo com esta especificacao:\n\n${SPEC}\n\nRegras: arquivo unico, HTML5, Three.js via importmap unpkg.com/three@0.160.0, comentarios em portugues, UI em portugues. Nao inclua som de passos nem ambiente de terror contínuo. Use apenas Web Audio API procedural para o som de proximidade/adrenalina e o jumpscare. Depois de escrever, confirme o caminho, numero de linhas e um resumo.`,
  { label: 'build: jogo_entidade.html', schema: BUILD_SCHEMA, phase: 'Construir' }
);

phase('Verificar');
const verify = await agent(
  `Leia o arquivo ${ALVO} e faça:
1. Extraia o(s) bloco(s) <script> e rode uma verificacao de sintaxe JS (equivalente a node --check). Reporte syntaxOk.
2. Audite cada requisito abaixo e preencha checks com PASS/FAIL/WARN + nota curta:
   - Arquivo unico HTML self-contained (so Three.js por CDN).
   - Primeira pessoa: WASD, Shift, mouse lock, ESC, E.
   - Entidade nasce atras do jogador.
   - Entidade vagueia/patrulha o tempo todo (nao para).
   - Movimento glitchado/bugado (trepidação, teleporte snap, piscar de visibilidade).
   - ZERO som de passos.
   - Nenhuma musica/ambiente de terror continuo.
   - Som de proximidade/adrenalina procedural (Web Audio) quando entidade perto (<12u), que para ao afastar.
   - HUD: fitas, aviso de proximidade, dica esconderijo, cruzinha.
   - Esconderijo (E) com deteccao desligada enquanto escondido.
   - Toque da entidade (<1.0u) = game over com jumpscare e tela de reiniciar.
   - Coletaveis (4 fitas) e vitoria por saida.
   - Comentarios em portugues, UI em portugues.
3. Escreva resumo final.`,
  { label: 'verify: requisitos', schema: VERIFY_SCHEMA, phase: 'Verificar' }
);

return { alvo: ALVO, build, verify };
