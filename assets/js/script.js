// Horários das legendas deste trecho. Os tempos das frases foram preservados; a onda permanece ativa por mais 5 segundos após a última frase desaparecer.
// A página exibe as legendas; o áudio não faz parte deste projeto.
// A tradução é exibida sem a interjeição inicial.
const cues = [
    { start: 30, end: 3220, text: "Se eu não sou tudo que você precisa" },
    { start: 3270, end: 5480, text: "Então me liberte" },
    { start: 5530, end: 8780, text: "Estou de joelhos" },
    { start: 8830, end: 12000, text: "Se você não é o certo para mim" },
    { start: 12050, end: 13240, text: "Então apenas me deixe ser" },
    { start: 13290, end: 16540, text: "Estou te implorando, por favor" },
    { start: 16590, end: 20520, text: "Estou rezando por portas fechadas e janelas abertas" },
    { start: 20570, end: 22200, text: "Estou me deixando levar pelo vento" },
    { start: 22250, end: 26380, text: "Não tenha medo de ir embora" },
    { start: 26430, end: 29640, text: "Se eu não sou tudo que você precisa" },
    { start: 29690, end: 32360, text: "Então me liberte" },
    { start: 32360, end: 36360, text: "Eu estou de joelhos esta noite" }
];
const lyric = document.getElementById('lyric');
const startHint = document.getElementById('startHint');
let eventTimers = [];
let running = false;
let sequenceStart = 0;
function clearSequenceTimers() {
    eventTimers.forEach(timerId => clearTimeout(timerId));
    eventTimers = [];
}
function revealWords(text) {
    // Revelação cinematográfica da frase inteira: entra suavemente em foco,
    // sem animar palavra por palavra e sem alterar a duração do trecho.
    lyric.textContent = text;
}
function showCue(cue) {
    if (!running)
        return;
    lyric.classList.remove('show', 'instant', 'soft-exit');
    lyric.replaceChildren();
    // Reflow garante que a transição suave também aconteça entre frases próximas.
    void lyric.offsetWidth;
    lyric.classList.add('show');
    if (cue.text === "Então apenas me deixe ser")
        lyric.classList.add('instant');
    revealWords(cue.text);
}
function hideCue(cue) {
    if (!running)
        return;
    if (cue && cue.text === "Então apenas me deixe ser") {
        // O fade começa somente no fim do cue; os horários da letra permanecem iguais. A saída é um pouco mais gradual.
        lyric.classList.remove('show');
        lyric.classList.add('soft-exit');
        return;
    }
    lyric.classList.remove('show');
}
function scheduleSequence() {
    sequenceStart = performance.now();
    cues.forEach(cue => {
        const startDelay = Math.max(0, cue.start - (performance.now() - sequenceStart));
        eventTimers.push(setTimeout(() => showCue(cue), startDelay));
        const endDelay = Math.max(0, cue.end - (performance.now() - sequenceStart));
        eventTimers.push(setTimeout(() => hideCue(cue), endDelay));
    });
    const finalEnd = cues[cues.length - 1].end;
    const finishDelay = Math.max(0, finalEnd - (performance.now() - sequenceStart));
    eventTimers.push(setTimeout(finishSequence, finishDelay + 5100));
}
function startSequence() {
    if (running)
        return;
    clearSequenceTimers();
    running = true;
    document.body.classList.add('playing');
    lyric.classList.remove('show', 'soft-exit', 'instant');
    lyric.replaceChildren();
    scheduleSequence();
}
function finishSequence() {
    clearSequenceTimers();
    running = false;
    document.body.classList.remove('playing');
    lyric.classList.remove('show', 'soft-exit', 'instant');
}
// A pessoa pode iniciar pelo botão, tocando na página ou usando Espaço.
startHint.addEventListener('click', startSequence);
document.addEventListener('pointerdown', event => {
    if (running || event.target.closest('a, button, input, textarea, select'))
        return;
    startSequence();
}, { passive: true });
document.addEventListener('keydown', event => {
    if (event.code !== 'Space' || event.repeat)
        return;
    if (event.target.closest('a, button, input, textarea, select'))
        return;
    event.preventDefault();
    startSequence();
});
// Pequeno campo de estrelas com posições estáveis a cada carregamento.
const stars = document.getElementById('stars');
let seed = 2324;
function random() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
for (let i = 0; i < 145; i++) {
    const star = document.createElement('span');
    star.className = 'star' + (i % 13 === 0 ? ' large' : '');
    star.style.left = (random() * 100) + '%';
    star.style.top = (random() * 100) + '%';
    star.style.setProperty('--opacity', (0.28 + random() * 0.65).toFixed(2));
    star.style.setProperty('--twinkle', (2.2 + random() * 4.8).toFixed(2) + 's');
    star.style.setProperty('--delay', (-random() * 5).toFixed(2) + 's');
    stars.appendChild(star);
}
// Barras decorativas do visualizador.
const wave = document.getElementById('wave');
for (let i = 0; i < 67; i++) {
    const bar = document.createElement('span');
    bar.className = 'bar';
    const h = 4 + Math.abs(Math.sin(i * 1.71) * Math.cos(i * .37)) * 27;
    bar.style.setProperty('--h', `${h}px`);
    bar.style.setProperty('--speed', `${.32 + (i % 7) * .1}s`);
    bar.style.setProperty('--delay', `${(i % 13) * -.07}s`);
    wave.appendChild(bar);
}
// Sem início automático: aguarda Espaço, clique ou toque na tela.
