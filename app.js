const openLetter = document.getElementById('openLetter');
const letter = document.getElementById('letter');
const hint = document.getElementById('hint');
const music = document.getElementById('music');
const musicButton = document.getElementById('musicButton');
const musicControls = document.getElementById('musicControls');
const previousButton = document.getElementById('previousButton');
const pauseButton = document.getElementById('pauseButton');
const nextButton = document.getElementById('nextButton');
const confettiLayer = document.getElementById('letterConfetti');
const nowPlaying = document.getElementById('nowPlaying');
const playlistToggle = document.getElementById('playlistToggle');
const playlistMenu = document.getElementById('playlistMenu');
const playlistButtons = document.querySelectorAll('.playlist-song');

// Keep these filenames in the same folder as index.html.
const songs = ['song.mp3', 'song2.mp3', 'song3.mp3', 'song4.mp3', 'song5.mp3', 'song6.mp3'];
const songTitles = [
  'Would You Fall in Love with Me Again',
  'Suffering',
  'Not Sorry for Loving You',
  'No Longer You',
  'We’ll Be Fine',
  'Open Arms'
];

let currentSong = 0;
let hasStarted = false;

function updatePlaylistDisplay() {
  nowPlaying.textContent = '♫ ' + songTitles[currentSong];
  playlistButtons.forEach((button, index) => {
    const selected = index === currentSong;
    button.classList.toggle('selected', selected);
    button.setAttribute('aria-current', selected ? 'true' : 'false');
  });
}

async function playSong(index) {
  currentSong = (index + songs.length) % songs.length;
  music.pause();
  music.src = songs[currentSong];
  music.load();
  updatePlaylistDisplay();

  try {
    await music.play();
    hasStarted = true;
    musicButton.hidden = true;
    musicControls.hidden = false;
    pauseButton.textContent = 'Ⅱ';
    pauseButton.setAttribute('aria-label', 'Pause');
  } catch (error) {
    // Keep the play control available if the selected audio file is missing
    // or the browser cannot play it.
    musicButton.hidden = false;
    musicButton.textContent = '▶';
    musicButton.setAttribute('aria-label', 'Play');
    musicControls.hidden = !hasStarted;
  }
}

function launchConfetti() {
  const symbols = ['✿', '❀', '✾', '✧', '✦', '♥', '✴'];
  const letterInner = document.querySelector('.letter-inner');
  const contentHeight = letterInner.scrollHeight;
  const contentWidth = letterInner.clientWidth;

  for (let n = 0; n < 125; n++) {
    const piece = document.createElement('span');
    const spread = Math.random() * Math.max(1, contentWidth - 36) + 18;
    const fallDistance = Math.max(180, contentHeight - 25 - Math.random() * 100);
    piece.className = 'confetti-piece';
    piece.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    piece.style.left = (contentWidth / 2 + (Math.random() * 30 - 15)) + 'px';
    piece.style.top = '18px';
    piece.style.setProperty('--fan', (spread - contentWidth / 2) + 'px');
    piece.style.setProperty('--fall', fallDistance + 'px');
    piece.style.setProperty('--drift', (Math.random() * 100 - 50) + 'px');
    piece.style.setProperty('--spin', (Math.random() * 900 - 450) + 'deg');
    piece.style.animationDelay = (Math.random() * 0.65) + 's';
    piece.style.animationDuration = (5.5 + Math.random() * 3) + 's';
    piece.style.fontSize = (13 + Math.random() * 17) + 'px';
    confettiLayer.appendChild(piece);
    setTimeout(() => piece.remove(), 10000);
  }
}

openLetter.addEventListener('click', () => {
  letter.classList.add('open');
  letter.setAttribute('aria-hidden', 'false');
  hint.textContent = 'A few words, just for you.';
  openLetter.style.display = 'none';
  launchConfetti();
});

// Move the dropdown outside the letter's clipped/animated container.
// This keeps the menu visible and clickable even when the letter has overflow:hidden.
document.body.appendChild(playlistMenu);

function positionPlaylistMenu() {
  const toggleRect = playlistToggle.getBoundingClientRect();
  playlistMenu.style.position = 'fixed';
  playlistMenu.style.left = '50%';
  playlistMenu.style.right = 'auto';
  playlistMenu.style.transform = 'translateX(-50%)';
  playlistMenu.style.width = 'min(520px, calc(100vw - 32px))';
  playlistMenu.style.maxHeight = 'min(70vh, 460px)';
  playlistMenu.style.overflowY = 'auto';
  playlistMenu.style.zIndex = '99999';

  // Measure after the menu becomes visible, then place it where it fits.
  const menuHeight = Math.min(playlistMenu.scrollHeight, window.innerHeight * 0.70, 460);
  const spaceBelow = window.innerHeight - toggleRect.bottom - 12;
  const top = spaceBelow >= Math.min(menuHeight, 250)
    ? toggleRect.bottom + 8
    : Math.max(12, toggleRect.top - menuHeight - 8);
  playlistMenu.style.top = top + 'px';
}

playlistToggle.addEventListener('click', () => {
  const opening = playlistMenu.hidden;
  playlistMenu.hidden = !opening;
  playlistToggle.setAttribute('aria-expanded', opening ? 'true' : 'false');
  playlistToggle.textContent = opening ? '⌃' : '⌄';
  if (opening) {
    // Wait for display to update before measuring its height.
    requestAnimationFrame(positionPlaylistMenu);
  }
});

window.addEventListener('resize', () => {
  if (!playlistMenu.hidden) positionPlaylistMenu();
});

window.addEventListener('scroll', () => {
  if (!playlistMenu.hidden) positionPlaylistMenu();
}, true);

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !playlistMenu.hidden) {
    playlistMenu.hidden = true;
    playlistToggle.textContent = '⌄';
    playlistToggle.setAttribute('aria-expanded', 'false');
  }
});

playlistButtons.forEach(button => {
  button.addEventListener('click', () => {
    const selectedIndex = Number(button.dataset.song);
    playlistMenu.hidden = true;
    playlistToggle.textContent = '⌄';
    playlistToggle.setAttribute('aria-expanded', 'false');
    // Choosing a title immediately starts that song.
    playSong(selectedIndex);
  });
});

musicButton.addEventListener('click', () => {
  if (!hasStarted) {
    playSong(currentSong);
  } else {
    music.play().then(() => {
      musicButton.hidden = true;
      musicControls.hidden = false;
      pauseButton.textContent = 'Ⅱ';
      pauseButton.setAttribute('aria-label', 'Pause');
    }).catch(() => {});
  }
});

pauseButton.addEventListener('click', () => {
  if (music.paused) {
    music.play().then(() => {
      pauseButton.textContent = 'Ⅱ';
      pauseButton.setAttribute('aria-label', 'Pause');
    }).catch(() => {});
  } else {
    music.pause();
    pauseButton.textContent = '▶';
    pauseButton.setAttribute('aria-label', 'Play');
  }
});

previousButton.addEventListener('click', () => playSong(currentSong - 1));
nextButton.addEventListener('click', () => playSong(currentSong + 1));
music.addEventListener('ended', () => playSong(currentSong + 1));


// Added hidden letter link. The existing letter and playlist logic above is untouched.
const classifiedEnvelope = document.getElementById('classifiedEnvelope');
if (classifiedEnvelope) {
  classifiedEnvelope.addEventListener('click', () => {
    window.location.href = 'classified.html';
  });
}
