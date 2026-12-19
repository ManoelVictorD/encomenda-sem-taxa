# Teste adversário - Encomenda Sem Taxa (baseline A21/A54)

Tentativas de quebrar o veredito e a interface antes da publicação, com o resultado esperado conferido em teste automatizado ou no gate:

1. **Domínio que imita o oficial** (`correios-encomenda-retida.exemplo`, `correios.com.br.evil.exemplo`, `correios.com.br@evil.exemplo`): sinal grave de domínio, veredito PARE, `tests/regras.test.js`.
2. **Jornada oficial completa** (correios.com.br + eu entrei + sem pressão + canal oficial + beneficiário oficial + meu código): etiqueta CONFERE, zero grave/atenção, testado.
3. **Cada cobrança de golpe sozinha** (Pix pessoa física, Pix empresa, boleto/cartão no site do link): PARE mesmo com todo o resto oficial, testado + invariante no fuzz.
4. **Canal e urgência de golpe sozinhos** (link por mensagem, anúncio, ligação, contagem regressiva, ameaça de devolução): PARE, testado + invariante no fuzz.
5. **Valor fora do canal oficial**: grave; dentro do canal oficial: ok; sem cobrança ainda: atenção, testado.
6. **XSS em rótulo salvo/importado** (`<img onerror>`): vira texto, nenhum elemento criado, `tests/ui-estados.test.js`; trava de `innerHTML` no lint.
7. **Importação maliciosa**: JSON estranho, gigante (mais de 200 mil caracteres, recusado antes de ler) ou com chaves extras: erro legível ou descarte, nunca exceção, `tests/store-validators.test.js`.
8. **Entrada absurda** (opções fora da lista, valor NaN/negativo/texto/enorme, domínio lixo): erro legível ou sinal de atenção, nunca exceção, testado + fuzz de 4000 iterações.
9. **Storage corrompido ou cheio**: lista vazia / erro legível, tela íntegra, testado.
10. **Texto extremo e lista longa de salvos**: 20 casos com rótulo de 80 caracteres sem quebrar layout, testado (jsdom) + overflow reprova no gate visual.
11. **Parâmetro de URL forjado** (`?valor=1`, `?veredito=confere`): ignorado, só `exemplo=1` é aceito e nenhum parâmetro muda regra ou veredito, testado.
12. **O app acessando o domínio conferido**: proibido por construção (sem `fetch`/XHR no código) e travado em teste estático.
