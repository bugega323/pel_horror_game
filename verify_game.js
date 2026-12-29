const fs = require('fs');
const c = fs.readFileSync('C:/Users/User/claude_convos/jogo_entidade.html', 'utf8');
const pares = { '{': '}', '[': ']', '(': ')' };
const pilha = [];
const abre = Object.keys(pares);
let emString = false, aspas = '', emCL = false, emCB = false;
for (let i = 0; i < c.length; i++) {
  const ch = c[i], prox = c[i + 1];
  if (emCL) { if (ch === '\n') emCL = false; continue; }
  if (emCB) { if (ch === '*' && prox === '/') { emCB = false; i++; } continue; }
  if (emString) { if (ch === aspas) emString = false; if (ch === '\\') i++; continue; }
  if (ch === '/' && prox === '/') { emCL = true; i++; continue; }
  if (ch === '/' && prox === '*') { emCB = true; i++; continue; }
  if (ch === '"' || ch === "'" || ch === '`') { emString = true; aspas = ch; continue; }
  if (abre.includes(ch)) pilha.push(pares[ch]);
  else if (Object.values(pares).includes(ch)) {
    if (pilha.pop() !== ch) { console.log('DESBALANCEADO na pos', i, 'char', ch); process.exit(1); }
  }
}
console.log('Tamanho:', c.length, 'bytes');
console.log('Linhas:', c.split('\n').length);
console.log(pilha.length === 0 ? 'CHAVES/COLCHETES/PARENTESES: BALANCEADOS OK' : 'SOBRANDO: ' + JSON.stringify(pilha));
console.log('Import Three.js:', c.includes('import * as THREE'));
console.log('Tags fechamento script/html:', c.includes('</script>') && c.includes('</html>'));
console.log('Sem som de passo:', !/passo/i.test(c));
console.log('Sem musica/ambiente de terror continuo:', !/(musica|ambiente de terror|ambiente continuo)/i.test(c));
console.log('Som de proximidade presente:', c.includes('somProximidade'));
console.log('Jumpscare presente:', c.includes('tocarJumpscare'));
console.log('Esconderijo (E) presente:', c.includes('ESCONDER-SE'));
console.log('Game over toque (<1.0):', c.includes('distJogador < 1.0'));
console.log('Vitoria 4 fitas porta:', c.includes('fitasColetadas >= 4') && c.includes('PORTA LIBERADA'));
