// Controle do Slider
let currentSlide = 0;
const slides = document.querySelectorAll('.slide');
const totalSlides = slides.length;
let slideInterval;

// Função para exibir o slide correto com base no índice ativo
function showSlide(index) {
    // Remove a classe 'active' de todos os slides
    slides.forEach(slide => slide.classList.remove('active'));
    
    // Atualiza o índice do slide de forma circular (se passar do limite volta para o início)
    currentSlide = (index + totalSlides) % totalSlides;
    
    // Adiciona a classe 'active' apenas no slide atual
    slides[currentSlide].classList.add('active');
}

// Função acionada pelos botões de avançar/voltar das setas
function moveSlide(direction) {
    showSlide(currentSlide + direction);
    resetTimer(); // Reinicia o cronômetro para evitar pulos indesejados ao clicar
}

// Inicializa a transição automática a cada 3 segundos (3000 milissegundos)
function startTimer() {
    slideInterval = setInterval(() => {
        moveSlide(1);
    }, 3000);
}

// Reinicia o tempo do slider caso o usuário interaja manualmente através das setas
function resetTimer() {
    clearInterval(slideInterval);
    startTimer();
}

// Inicia o slider assim que a página carrega
document.addEventListener("DOMContentLoaded", () => {
    startTimer();
});

// ==========================================
// CONTROLE DO MINI PLAYER (NOVO)
// ==========================================
const audio = document.getElementById('audio-track');
const playPauseBtn = document.getElementById('play-pause-btn');
const playIcon = document.getElementById('play-icon');
const disk = document.getElementById('player-disk');
const progressBar = document.getElementById('progress-bar');
const progressContainer = document.getElementById('progress-container');

// Controla a ação de Play e Pause
function togglePlay() {
    if (audio.paused) {
        audio.play();
        playIcon.classList.remove('fa-play');
        playIcon.classList.add('fa-pause'); // Muda o ícone para pausa
        disk.classList.add('playing');       // Inicia a rotação do disco
    } else {
        audio.pause();
        playIcon.classList.remove('fa-pause');
        playIcon.classList.add('fa-play');  // Muda o ícone para play
        disk.classList.remove('playing');    // Para a rotação do disco
    }
}

// Atualiza a barra de progresso conforme a música toca
function updateProgress(e) {
    const { duration, currentTime } = e.srcElement;
    if (duration) {
        const progressPercent = (currentTime / duration) * 100;
        progressBar.style.width = `${progressPercent}%`;
    }
}

// Permite ao usuário clicar na barra de progresso para pular partes da música
function setProgress(e) {
    const width = this.clientWidth;
    const clickX = e.offsetX;
    const duration = audio.duration;

    if (duration) {
        audio.currentTime = (clickX / width) * duration;
    }
}

// Ouvintes de Eventos (Event Listeners)
playPauseBtn.addEventListener('click', togglePlay);
audio.addEventListener('timeupdate', updateProgress);
progressContainer.addEventListener('click', setProgress);

// Reseta o player visualmente quando a música termina
audio.addEventListener('ended', () => {
    playIcon.classList.remove('fa-pause');
    playIcon.classList.add('fa-play');
    disk.classList.remove('playing');
    progressBar.style.width = '0%';
});
// ==========================================
// SISTEMA DE LEITURA DE PÁGINA (TEXT-TO-SPEECH)
// ==========================================

const voiceBtn = document.getElementById('toggle-voice-btn');
const voiceIcon = document.getElementById('voice-icon');
const voiceStatusText = document.getElementById('voice-status-text');
const voiceOptions = document.getElementById('voice-options');
const voiceSelect = document.getElementById('voice-gender-select');

let isVoiceActive = false;
let synth = window.speechSynthesis;
let currentUtterance = null;
let voices = [];

// Carrega as vozes disponíveis no navegador
function loadVoices() {
    voices = synth.getVoices();
}

// O carregamento de vozes é assíncrono em alguns navegadores (como Chrome)
if (synth.onvoiceschanged !== undefined) {
    synth.onvoiceschanged = loadVoices;
}

// Função para falar um texto
function speakText(text) {
    if (!isVoiceActive) return;
    
    // Para qualquer leitura que esteja acontecendo no momento
    synth.cancel();

    if (text.trim() === '') return;

    currentUtterance = new SpeechSynthesisUtterance(text);
    
    // Filtra as vozes em Português (pt-BR ou pt-PT)
    const ptVoices = voices.filter(v => v.lang.startsWith('pt'));
    
    // Tenta selecionar uma voz baseado no gênero escolhido pelo usuário
    const selectedGender = voiceSelect.value; 
    let chosenVoice = null;

    if (ptVoices.length > 0) {
        if (selectedGender === 'male') {
            // Tenta achar vozes com nomes tradicionalmente masculinos conhecidos (ex: Daniel, Heloisa para fem)
            chosenVoice = ptVoices.find(v => v.name.toLowerCase().includes('daniel') || v.name.toLowerCase().includes('male') || v.name.toLowerCase().includes('google português')) || ptVoices[0];
        } else {
            chosenVoice = ptVoices.find(v => v.name.toLowerCase().includes('maria') || v.name.toLowerCase().includes('heloisa') || v.name.toLowerCase().includes('luciana') || v.name.toLowerCase().includes('female')) || ptVoices[0];
        }
    }

    if (chosenVoice) {
        currentUtterance.voice = chosenVoice;
    }

    synth.speak(currentUtterance);
}

// Alterna o estado do leitor (Ativo / Desativado)
voiceBtn.addEventListener('click', () => {
    isVoiceActive = !isVoiceActive;

    if (isVoiceActive) {
        // Ativa o leitor
        voiceIcon.className = 'fa-solid fa-volume-high';
        voiceStatusText.textContent = 'Leitor Ativado';
        voiceOptions.classList.remove('hidden');
        speakText("Leitor de voz ativado. Passe o mouse sobre os textos para ouvir.");
    } else {
        // Desativa o leitor
        synth.cancel();
        voiceIcon.className = 'fa-solid fa-volume-xmark';
        voiceStatusText.textContent = 'Leitor Desativado';
        voiceOptions.classList.add('hidden');
    }
});

// Adiciona o evento de leitura automática ao passar o mouse (Hover) nos elementos de texto
const textElements = document.querySelectorAll('h1, h2, h3, p, .nav-link, .slide-caption');

textElements.forEach(element => {
    element.addEventListener('mouseenter', () => {
        if (isVoiceActive) {
            // Lê o conteúdo de texto do elemento
            speakText(element.innerText);
        }
    });

    element.addEventListener('mouseleave', () => {
        if (isVoiceActive) {
            // Para de falar imediatamente ao tirar o mouse do elemento
            synth.cancel();
        }
    });
});
// ==========================================
// CONTROLE DE TEMA (CLARO / ESCURO)
// ==========================================

const themeToggleBtn = document.getElementById('theme-toggle');
const themeIcon = document.getElementById('theme-icon');

// Verifica se o usuário já tinha uma preferência salva anteriormente
const savedTheme = localStorage.getItem('theme');
if (savedTheme === 'light') {
    document.body.classList.add('light-theme');
    themeIcon.className = 'fa-solid fa-sun'; // Se era claro, mostra o Sol
}

themeToggleBtn.addEventListener('click', () => {
    // Adiciona o efeito visual de giro ao botão
    themeToggleBtn.classList.add('rotate-effect');
    
    // Remove a classe de rotação após a animação acabar para poder usá-la de novo no próximo clique
    setTimeout(() => {
        themeToggleBtn.classList.remove('rotate-effect');
    }, 500);

    // Alterna a classe de tema claro no body
    document.body.classList.toggle('light-theme');

    // Altera o ícone e salva a preferência
    if (document.body.classList.contains('light-theme')) {
        themeIcon.className = 'fa-solid fa-sun'; // Muda para Sol
        localStorage.setItem('theme', 'light');  // Salva no navegador
    } else {
        themeIcon.className = 'fa-solid fa-moon'; // Muda para Lua
        localStorage.setItem('theme', 'dark');   // Salva no navegador
    }
});