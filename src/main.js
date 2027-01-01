import { supabase } from './supabase'
import './style.css'

// ======================================
// APP INITIALIZATION
// ======================================

const appRoot = document.querySelector('#app');

if (!appRoot) {
  throw new Error('App container #app was not found.');
}

// ======================================
// VISITOR NAME
// ======================================

let visitorName = '';

// ======================================
// CINEMATIC NAME GATE
// ======================================

function showNameGate() {

  appRoot.innerHTML = `
    <main class="name-gate">

      <div class="gate-noise"></div>
      <div class="gate-orb gate-orb-one"></div>
      <div class="gate-orb gate-orb-two"></div>

      <div class="gate-stars" id="gate-stars"></div>

      <div class="gate-top">
        <span>TK ✦</span>
        <span>THE 2027 EXPERIENCE</span>
      </div>

      <section class="gate-content">

        <div class="gate-emblem">
          <div class="emblem-ring"></div>
          <div class="emblem-inner">✦</div>
        </div>

        <p class="gate-overline">
          BEFORE THE MEMORIES BEGIN
        </p>

        <h1 class="gate-title">
          Every story<br>
          <span>starts with a name.</span>
        </h1>

        <p class="gate-description">
          Before you enter our little universe,<br>
          tell us what we should call you.
        </p>

        <form id="name-form" class="name-form">

          <label for="visitor-name">
            YOUR NAME
          </label>

          <div class="name-input-wrap">

            <span class="input-symbol">✦</span>

            <input
              id="visitor-name"
              type="text"
              placeholder="Enter your name..."
              autocomplete="given-name"
              minlength="6"
              maxlength="30"
              required
            >

            <span class="input-check" id="input-check">✧</span>

          </div>

          <div class="name-meta">
            <span id="name-hint">At least 6 characters required</span>
            <span id="name-counter">0 / 30</span>
          </div>

          <p class="name-error" id="name-error" aria-live="polite"></p>

          <button type="submit" class="gate-button" id="gate-button">

            <span>STEP INTO THE EXPERIENCE</span>
            <span class="gate-arrow">↗</span>

          </button>

        </form>

        <p class="gate-footer">
          A YEAR OF MEMORIES · A WORLD OF FRIENDSHIP
        </p>

      </section>

      <div class="gate-bottom">
        <span>EST. 2026</span>
        <span>MADE WITH MEMORIES ♡</span>
      </div>

    </main>
  `;

  const stars = document.querySelector('#gate-stars');

  // Floating particles
  for (let i = 0; i < 75; i++) {

    const star = document.createElement('span');

    star.className = 'gate-particle';

    star.style.left = Math.random() * 100 + '%';
    star.style.top = Math.random() * 100 + '%';

    star.style.animationDelay = -Math.random() * 8 + 's';
    star.style.animationDuration = (4 + Math.random() * 8) + 's';

    stars.appendChild(star);

  }

  const input = document.querySelector('#visitor-name');
  const counter = document.querySelector('#name-counter');
  const hint = document.querySelector('#name-hint');
  const check = document.querySelector('#input-check');
  const error = document.querySelector('#name-error');
  const form = document.querySelector('#name-form');
  const button = document.querySelector('#gate-button');

  // Live validation
  input.addEventListener('input', () => {

    const value = input.value.trim();
    const valid = value.length >= 6;

    counter.textContent = value.length + ' / 30';

    input.classList.toggle('name-valid', valid);

    check.textContent = valid ? '✓' : '✧';

    hint.textContent = valid
      ? 'Your entrance is ready ✦'
      : 'At least 6 characters required';

    error.textContent = '';

  });

 
form.addEventListener('submit', async (e) => {

  e.preventDefault();

  const cleanName = input.value.trim();
  const nameParts = cleanName.split(/\s+/);

  const repeatedWord = nameParts.some(
    (word, index) =>
      nameParts.findIndex(
        w => w.toLowerCase() === word.toLowerCase()
      ) !== index
  );

  // Validate BEFORE loading starts
  if (
    cleanName.length < 5 ||
    cleanName.length > 40 ||
    nameParts.length < 2 ||
    !/^[A-Za-z]+(?: [A-Za-z]+)*$/.test(cleanName) ||
    /([A-Za-z])\1{3,}/i.test(cleanName) ||
    repeatedWord
  ) {

    // Record rejected attempt
    const { error: attemptError } = await supabase
      .from('visitor_attempts')
      .insert([
        {
          name: cleanName,
          attempt_status: 'rejected'
        }
      ]);

    if (attemptError) {
      console.error('Failed attempt logging:', attemptError);
    }

    error.textContent =
      'Please enter your proper full name (first and last name).';

    input.focus();
    return;
  }

  visitorName = cleanName;

  // Start loading only after validation
  button.disabled = true;

  button.innerHTML = `
    <span>SAVING YOUR ENTRY...</span>
    <span>✦</span>
  `;

  try {

    
let ipAddress = null;

// Retrieve visitor's public IP address
try {
  const response = await fetch(
    'https://api.ipify.org?format=json'
  );

  if (!response.ok) {
    throw new Error('IP lookup failed');
  }

  const ipData = await response.json();
  ipAddress = ipData.ip;

  console.log('Visitor IP:', ipAddress);

} catch (ipError) {
  console.warn('Could not retrieve visitor IP:', ipError);
}

// Save visitor details to Supabase
const { error: saveError } = await supabase
  .from('visitor_entries')
  .insert([
    {
      name: cleanName,
      ip_address: ipAddress
    }
  ]);

    if (saveError) {
      throw saveError;
    }

    console.log('Visitor entry saved successfully');

    button.innerHTML = `
      <span>PREPARING YOUR EXPERIENCE...</span>
      <span>✦</span>
    `;

    document.querySelector('.name-gate')
      .classList.add('gate-exit');

    setTimeout(() => {
      showBalloonIntro();
    }, 1100);

  } catch (saveError) {

    console.error('Visitor tracking error:', saveError);

    error.textContent =
      'Unable to save your entry. Please try again.';

    button.disabled = false;

    button.innerHTML = `
      <span>STEP INTO THE EXPERIENCE</span>
      <span class="gate-arrow">↗</span>
    `;

  }

});


  // Focus after entrance animation
  setTimeout(() => input.focus(), 1200);

}

// ======================================
// START WEBSITE
// ======================================

showNameGate();

// ======================================
// FULL SCREEN FALLING BALLOON EXPERIENCE
// ======================================

function showBalloonIntro() {

  appRoot.innerHTML = `
    <main class="balloon-screen">

      <div class="balloon-glow"></div>
      <div class="balloon-stars"></div>

      <div class="balloon-heading">
        <p>ONE LAST CELEBRATION BEFORE WE BEGIN</p>
        <h1>Make a Wish <span>for 2027</span></h1>
        <div class="balloon-divider"></div>
        <p class="balloon-subtitle" id="personal-balloon-message">
  Pop any five balloons to unlock our memories.
</p>
      </div>

      <div class="balloon-stage" id="balloon-stage"></div>

      <div class="balloon-bottom">
        <div class="balloon-progress">
          <span id="balloon-count">0</span> / 5 POPPED
        </div>

        <p id="balloon-message">
          Every pop brings us closer to the memories...
        </p>
      </div>

      <div class="balloon-confetti" id="balloon-confetti"></div>

    </main>
  `;

  const stage = document.querySelector('#balloon-stage');
  const countDisplay = document.querySelector('#balloon-count');
  const message = document.querySelector('#balloon-message');
  const confetti = document.querySelector('#balloon-confetti');
  if (visitorName) {
  document.querySelector('#personal-balloon-message')
    .textContent = `${visitorName}, pop five balloons to unlock our memories.`;
}

  let popped = 0;
  let completed = false;

  const colors = [
    'gold-balloon',
    'cream-balloon',
    'rose-balloon'
  ];

  const messages = [
    'One down! Four more to go.',
    'Looking good! Keep going.',
    'Three popped! The excitement is building.',
    'Just one more balloon!',
    'The memories are waiting for you! ❤️'
  ];

  // Continuously create falling balloons
  function createBalloon() {

    if (completed) return;

    const balloon = document.createElement('button');

    balloon.className =
      'balloon-btn ' +
      colors[Math.floor(Math.random() * colors.length)];

    balloon.setAttribute('aria-label', 'Pop a balloon');

    balloon.style.left = Math.random() * 92 + '%';

    balloon.style.animationDuration =
      (16 + Math.random() * 10) + 's';

    balloon.style.animationDelay =
      (-Math.random() * 8) + 's';

    
    balloon.innerHTML = '<span></span>';

    stage.appendChild(balloon);

    balloon.addEventListener('click', () => {

      if (completed || balloon.classList.contains('popped')) return;

      balloon.classList.add('popped');
      balloon.disabled = true;

      popped++;

      countDisplay.textContent = popped;
      message.textContent = messages[popped - 1];

      // Pop particles
      for (let i = 0; i < 14; i++) {

        const particle = document.createElement('span');

        particle.className = 'pop-particle';

        particle.style.left =
          (balloon.offsetLeft + balloon.offsetWidth / 2) + 'px';

        particle.style.top =
          (balloon.offsetTop + balloon.offsetHeight / 2) + 'px';

        particle.style.setProperty('--angle', (i * 360 / 14) + 'deg');

        confetti.appendChild(particle);

        setTimeout(() => particle.remove(), 1000);

      }

      balloon.remove();

      if (popped === 5) {

        completed = true;

        stage.querySelectorAll('.balloon-btn').forEach(b => {
          b.disabled = true;
        });

        message.textContent = 'Welcome to our world! ✨';

        setTimeout(() => {
          showWelcome();
        }, 1500);

      }

    });

  }

  // Fill the screen immediately
  for (let i = 0; i < 35; i++) {
    createBalloon();
  }

  // Keep adding balloons
  const balloonInterval = setInterval(() => {

    if (completed) {
      clearInterval(balloonInterval);
      return;
    }

    createBalloon();

    // Keep the number of balloons manageable
    const allBalloons = stage.querySelectorAll('.balloon-btn');

    if (allBalloons.length > 55) {
      allBalloons[0].remove();
    }

  }, 350);

}


// ======================================
// EXISTING WELCOME SCREEN
// ======================================

function showWelcome() {

  appRoot.innerHTML = `
    <main class="welcome">

      <div class="gold-orb"></div>
      <div class="stars" id="stars"></div>

      <nav class="top-nav">
        <div class="brand">TK<span>✦</span></div>
        <div class="nav-label">A SPECIAL EDITION · 2027</div>
      </nav>

      <section class="hero">

        <div class="eyebrow">
          <span></span>
          THE YEAR WE WILL NEVER FORGET
          <span></span>
        </div>

        <h1>
          <span class="team-name">@Teamkanyaraasi</span>
          <span class="team-second">.Unfiltered</span>
        </h1>

        <div class="gold-line"></div>

        <p class="subtitle">
          Different personalities. Countless memories.
          <br>
          One unforgettable journey.
        </p>

        <div class="year">20<span>27</span></div>

        <button class="enter-btn" id="enter-btn">
          <span>ENTER OUR WORLD</span>
          <span class="arrow">↗</span>
        </button>

        <p class="bottom-note">
          CREATED WITH MEMORIES · MADE FOR FRIENDS
        </p>

      </section>

      <div class="corner corner-left">✦</div>
      <div class="corner corner-right">✦</div>

    </main>
  `;

  const stars = document.querySelector('#stars');

  for (let i = 0; i < 45; i++) {

    const star = document.createElement('span');

    star.className = 'particle';
    star.style.left = Math.random() * 100 + '%';
    star.style.top = Math.random() * 100 + '%';
    star.style.animationDelay = Math.random() * 5 + 's';
    star.style.animationDuration = (3 + Math.random() * 5) + 's';

    stars.appendChild(star);

  }

  document.querySelector('#enter-btn')
    .addEventListener('click', showStory);

}

function showStory() {

  appRoot.innerHTML = `
    <main class="story-screen">

      <div class="story-glow"></div>

      <div class="story-content">

        <p class="story-small">
          @Teamkanyaraasi.Unfiltered
        </p>

        <h1 id="story-text">
          Every group has a story...
        </h1>

        <div class="story-line"></div>

        <button id="story-next" class="enter-btn">
          CONTINUE <span class="arrow">↗</span>
        </button>

      </div>
    </main>
  `;

  const messages = [
    'Every group has a story...',
    'Ours is a little different.',
    'Filled with chaos, laughter and unforgettable memories.',
    'And these are the people behind it.'
  ];

  let current = 0;

  document.querySelector('#story-next').addEventListener('click', () => {

    current++;

    if (current < messages.length) {
      document.querySelector('#story-text').textContent = messages[current];
    } else {
      showReveal(0);
    }

  });

}

// ======================================
// TEAM KANYARAASI - FRIENDS DATA
// ======================================

const friends = [
  {
    name: "Guruuu",
    title: "THE MOOD CHANGER",
    photo: "/images/friends/person-01.jpeg",
    description: "Some days, life seems to have its own plans for this guy, but somehow he always finds a way to make the day enjoyable. A person with different moods, unexpected moments and a personality that keeps the group interesting. Whether he's having one of his quieter days or bringing the fun back into the classroom, there's never a dull moment around him. One thing is certain: his presence adds its own flavour to the gang."
  },
  {
    name: "Maniii",
    title: "THE MISCHIEF MASTER",
    photo: "/images/friends/person-02.jpeg",
    description: "A genuinely good person with a mischievous side that makes things interesting. Always capable of turning an ordinary situation into something unexpected, this guy brings his own kind of entertainment to the group. Behind all those little mischievous moments is someone who makes the classroom experience more memorable. Never underestimate the next thing he might come up with!"
  },
  {
    name: "Rishikk",
    title: "THE CLASSROOM ENTERTAINER",
    photo: "/images/friends/person-03.jpeg",
    description: "The person who somehow becomes the centre of classroom jokes and teasing, yet never misses an opportunity to make fun of everything around him. He knows how to turn even the simplest situation into a comedy scene. His reactions, his sense of humour and the countless funny moments make him one of the unforgettable characters of the batch."
  },
  {
    name: "Reviii",
    title: "THE FUN MACHINE",
    photo: "/images/friends/person-04.jpeg",
    description: "When it comes to fun, enjoyment and making memories, this person definitely knows how to bring the energy. Always carrying a lively presence, he makes ordinary classroom moments feel a little more special. Whether it's random conversations, unexpected comedy or just enjoying time with the gang, he knows how to make every moment count."
  },
  {
    name: "Rishikkkk",
    title: "THE TROUBLEMAKER",
    photo: "/images/friends/person-05.jpeg",
    description: "If there's someone who enjoys teasing others, creating funny situations and keeping the classroom entertained, this guy definitely deserves a mention. He has a talent for finding opportunities to pull someone's leg and turn simple interactions into hilarious moments. Always ready with another mischievous move, he makes sure the classroom never runs out of entertainment."
  },
  {
    name: "Ganaaa",
    title: "THE NEW ENTRY WITH BIG MEMORIES",
    photo: "/images/friends/person-06.jpeg",
    description: "A relatively new addition to the class, but someone who managed to become part of the memories surprisingly quickly. Sometimes it doesn't take years to become an important part of a group; a few months filled with the right people and the right moments are enough. Despite joining later, he has already earned his place in the story of this batch. And the best memories might still be ahead!"
  },
  {
    name: "Neeruu",
    title: "THE SILENT COMEDIAN",
    photo: "/images/friends/person-07.jpeg",
    description: "Not necessarily the loudest person in the room, but definitely someone who knows how to make things funny. Usually speaks less, observes more and then unexpectedly comes up with something that makes everyone laugh. His quiet nature combined with his sense of humour gives him a personality of his own. Sometimes the funniest people don't need to talk much!"
  },
  {
    name: "Likithhh",
    title: "THE BUSINESS-MINDED RARE VISITOR",
    photo: "/images/friends/person-08.jpeg",
    description: "A person whose college appearances might sometimes feel like special guest appearances! With businesses to manage and plenty of things happening outside the classroom, college attendance isn't always his strongest speciality. But whenever he makes an appearance, he knows how to enjoy the moment, connect with the gang and create some entertaining memories. A different schedule, a different lifestyle, but definitely part of the batch story!"
  },
  {
    name: "Nikhill",
    title: "THE SPECIAL APPEARANCE",
    photo: "/images/friends/person-09.jpeg",
    description: "Another member whose college appearances sometimes feel like limited-edition events! His presence might not always be guaranteed, but that makes the moments when he does show up even more memorable. Every batch has those people whose attendance becomes a topic of discussion, and this guy has certainly earned his place in that category. An unforgettable character in our classroom collection!"
  },
  {
    name: "Likithhh",
    title: "THE MYSTERY CHARACTER",
    photo: "/images/friends/person-10.jpg",
    description: "                                            "
  }
];

// ======================================
// CINEMATIC FRIEND REVEAL
// ======================================

function showReveal(index) {

  const friend = friends[index];

  if (!friend) return;

  appRoot.innerHTML = `
    <main class="reveal-screen">

      <div class="reveal-glow"></div>

      <div class="reveal-container">

        <p class="reveal-brand">
          @Teamkanyaraasi.Unfiltered
        </p>

        <p class="person-number">
          PERSON <span>${String(index + 1).padStart(2, '0')}</span>
          / ${String(friends.length).padStart(2, '0')}
        </p>

        <h1 class="person-name">
          ${friend.name}
        </h1>

        <p class="person-title">
          ${friend.title}
        </p>

        <div class="photo-frame">
          <img
            src="${friend.photo}"
            alt="Portrait of ${friend.name}"
            class="person-photo"
          >
        </div>

        <div class="description-box">
          <p>${friend.description}</p>
        </div>

        <div class="reveal-progress">

          <span>${String(index + 1).padStart(2, '0')}</span>

          <div class="progress-track">
            <div class="progress-fill"
              style="width:${((index + 1) / friends.length) * 100}%">
            </div>
          </div>

          <span>${String(friends.length).padStart(2, '0')}</span>

        </div>

        <div class="reveal-navigation">

          <button id="previous-person"
            class="nav-btn"
            ${index === 0 ? 'disabled' : ''}>
            ← PREVIOUS
          </button>

          <button id="next-person" class="nav-btn next-btn">
            ${index === friends.length - 1
              ? 'FINISH ✦'
              : 'NEXT PERSON ↗'}
          </button>

        </div>

      </div>
    </main>
  `;

  document.querySelector('#previous-person')
    .addEventListener('click', () => {

      if (index > 0) {
        showReveal(index - 1);
      }

    });

  document.querySelector('#next-person')
    .addEventListener('click', () => {

      if (index < friends.length - 1) {
        showReveal(index + 1);
      } else {
        showAnnualDay();
      }

    });

}

// ======================================
// ANNUAL DAY - INFINITE MEMORIES
// ======================================

function showAnnualDay() {

  // Generate 27 image paths
  const photos = Array.from({ length: 27 }, (_, i) =>
    `/images/annual-day/annual-${String(i + 1).padStart(2, '0')}.jpeg`
  );

  // Proper random shuffle (Fisher-Yates)
  for (let i = photos.length - 1; i > 0; i--) {

    const j = Math.floor(Math.random() * (i + 1));

    [photos[i], photos[j]] = [photos[j], photos[i]];

  }

  appRoot.innerHTML = `
    <section class="annual-screen">

      <div class="annual-heading">

        <span class="annual-overline">
          A COLLECTION OF MOMENTS
        </span>

        <h1>
          Little Moments,<br>
          <span>Infinite Memories.</span>
        </h1>

        <p>
          Some days become memories we'll never forget. ❤️
        </p>

      </div>

      <div class="annual-collage">

        ${photos.map((photo, i) => `
          <div class="annual-photo photo-${i % 7}">
            <img
              src="${photo}"
              alt="Annual Day memory ${i + 1}"
              loading="${i < 8 ? 'eager' : 'lazy'}"
            >
          </div>
        `).join('')}

      </div>

      <div class="annual-bottom">

        <div class="memory-counter">
          <strong id="memory-count">0</strong>
          <span>FRIENDS · INFINITE MEMORIES ♾️</span>
        </div>

        <p>Every picture holds a story.</p>

        <button id="annual-continue">
          ONE LAST THING ✦
        </button>

      </div>

    </section>
  `;

  // Animated memory counter
  let count = 0;

  const counter = document.querySelector('#memory-count');

  const counterTimer = setInterval(() => {

    count++;

    if (counter) {
      counter.textContent = count;
    }

    if (count >= friends.length) {
      clearInterval(counterTimer);
    }

  }, 120);

  // Continue to final screen
  document.querySelector('#annual-continue')
    .addEventListener('click', showFinale);

}

// ======================================
// FINAL FAREWELL SCREEN
// ======================================

function showFinale() {

  appRoot.innerHTML = `
    <section class="farewell-screen">

      <div class="farewell-particles">

        ${Array.from({ length: 35 }, (_, i) => `
          <span style="
            left:${(i * 37) % 100}%;
            top:${(i * 19) % 100}%;
            animation-delay:-${i * 0.7}s;
          "></span>
        `).join('')}

      </div>

      <div class="farewell-glow"></div>

      <div class="farewell-content">

        <p class="farewell-eyebrow">
          A LITTLE MESSAGE FROM THE HEART
        </p>

        <div class="farewell-star">✦</div>

        <h1 class="farewell-heading">
          THANK YOU
          <span>FOR EVERYTHING.</span>
        </h1>

        <div class="farewell-line"></div>

        <p class="farewell-message">
          As this year comes to an end, there's something
          we never want to forget.
        </p>

        <p class="farewell-message">
          The random laughs, the endless teasing, the
          classroom madness, the little arguments,
          the unforgettable moments and all those
          memories that made ordinary days special.
        </p>

        <p class="farewell-message">
          We may not get another year like this.
          Life will take us in different directions,
          new chapters will begin, and things may never
          be quite the same again.
        </p>

        <h2 class="farewell-highlight">
          BUT THIS CHAPTER<br>
          WILL ALWAYS BE OURS.
        </h2>

        <p class="farewell-last">
          Thank you for being a part of this beautiful
          journey. Every single one of you made this
          year worth remembering.
        </p>

        <div class="farewell-signature">
          <span>WITH LOVE,</span>
          <strong>@Teamkanyaraasi.Unfiltered</strong>
        </div>

        <div class="farewell-year">
          2026 — FOREVER IN OUR MEMORIES
        </div>

        <button id="replay-story" class="farewell-button">
          RELIVE OUR STORY ✦
        </button>

        <p class="farewell-wish">
          HAPPY NEW YEAR 2027
        </p>

        <p class="final-surprise">
          Some people become memories.<br>
          Some memories become forever. ♾️
        </p>

      </div>
    </section>
  `;

  document.querySelector('#replay-story')
    .addEventListener('click', showStory);

}

// ======================================
// BACKGROUND MUSIC
// ======================================

const memoryMusic = new Audio('/audio/memories.mp3');

memoryMusic.loop = true;
memoryMusic.volume = 0.35;

let musicStarted = false;

const musicButton = document.createElement('button');

musicButton.id = 'music-toggle';
musicButton.textContent = '♫ MUSIC OFF';

document.body.appendChild(musicButton);

async function startMemoryMusic() {

  if (musicStarted) return;

  try {

    await memoryMusic.play();

    musicStarted = true;
    musicButton.textContent = '♫ MUSIC ON';

  } catch (error) {

    musicStarted = false;
    musicButton.textContent = '♫ MUSIC OFF';

    console.log('Music playback waiting for permission:', error);

  }

}

async function toggleMemoryMusic() {

  if (memoryMusic.paused) {

    await startMemoryMusic();

  } else {

    memoryMusic.pause();

    musicStarted = false;

    musicButton.textContent = '♫ MUSIC OFF';

  }

}

musicButton.addEventListener('click', (e) => {

  e.stopPropagation();

  toggleMemoryMusic();

});

// Start music on the first interaction anywhere else
document.addEventListener('click', (e) => {

  if (e.target.closest('#music-toggle')) return;

  startMemoryMusic();

});

// ======================================
// UNIVERSAL ENTER KEY NAVIGATION
// ======================================

document.addEventListener('keydown', (e) => {

  if (e.key !== 'Enter' || e.repeat) return;

  // Don't interfere with typing
  if (
    e.target.closest(
      'input, textarea, select, [contenteditable="true"]'
    )
  ) return;

  // Pop the next balloon using Enter
  const nextBalloon = document.querySelector(
    '.balloon-btn:not(.popped):not(:disabled)'
  );

  if (nextBalloon) {
    e.preventDefault();
    nextBalloon.click();
    return;
  }

  if (
    e.target.closest(
      'input, textarea, select, [contenteditable="true"]'
    )
  ) return;

  // Let focused buttons handle their own Enter
  if (e.target.closest('button')) return;

  // Don't navigate while photo viewer is open
  const viewer = document.querySelector('#memory-lightbox');

  if (viewer?.classList.contains('lightbox-visible')) return;

  const navigationButtons = [
    '#enter-btn',
    '#story-next',
    '#next-person',
    '#annual-continue',
    '#replay-story'
  ];

  for (const selector of navigationButtons) {

    const button = document.querySelector(selector);

    if (button && !button.disabled) {

      e.preventDefault();

      button.click();

      return;

    }

  }

});

// ======================================
// FULL-SCREEN PHOTO VIEWER
// ======================================

appRoot.addEventListener('click', (e) => {

  const photo = e.target.closest('.annual-photo img');

  if (!photo) return;

  let viewer = document.querySelector('#memory-lightbox');

  // Create viewer only once
  if (!viewer) {

    viewer = document.createElement('div');

    viewer.id = 'memory-lightbox';

    viewer.innerHTML = `
      <button id="close-memory-photo" aria-label="Close photo">
        ✕
      </button>

      <img
        id="expanded-memory-photo"
        alt="Annual Day memory"
      >

      <p>INFINITE MEMORIES ♾️</p>
    `;

    document.body.appendChild(viewer);

    // Close only when clicking outside the image or close button
    viewer.addEventListener('click', (event) => {

      if (
        event.target === viewer ||
        event.target.closest('#close-memory-photo')
      ) {

        viewer.classList.remove('lightbox-visible');

      }

    });

  }

  viewer.querySelector('#expanded-memory-photo').src = photo.src;

  viewer.classList.add('lightbox-visible');

});

// Escape key closes photo viewer
document.addEventListener('keydown', (e) => {

  if (e.key === 'Escape') {

    document.querySelector('#memory-lightbox')
      ?.classList.remove('lightbox-visible');

  }

});

// ======================================
// GOLDEN MAGIC CURSOR + TOUCH SPARKLES
// ======================================

let lastSparkle = 0;

function createMagicSparkle(x, y) {

  if (Date.now() - lastSparkle < 45) return;

  lastSparkle = Date.now();

  const sparkle = document.createElement('span');

  sparkle.className = 'gold-cursor-sparkle';

  sparkle.style.left = x + 'px';
  sparkle.style.top = y + 'px';

  document.body.appendChild(sparkle);

  setTimeout(() => {

    sparkle.remove();

  }, 750);

}

// Desktop mouse movement
document.addEventListener('mousemove', (e) => {

  createMagicSparkle(e.clientX, e.clientY);

});

// Mobile touch movement
document.addEventListener('touchmove', (e) => {

  const touch = e.touches[0];

  if (!touch) return;

  createMagicSparkle(touch.clientX, touch.clientY);

}, { passive: true });

// Mobile touch start
document.addEventListener('touchstart', (e) => {

  const touch = e.touches[0];

  if (!touch) return;

  createMagicSparkle(touch.clientX, touch.clientY);

}, { passive: true });

// ======================================
// WEBSITE INITIALIZATION COMPLETE
// ======================================

console.log('✦ Team Kanyaraasi website initialized successfully.');
