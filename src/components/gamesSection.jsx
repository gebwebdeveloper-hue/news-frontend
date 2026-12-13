import { useEffect, useState } from 'react';
import XoGame from './XoGame';
import DotsAndBoxesGame from './DotsAndBoxesGame';
import './gamesSection.css';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const CONTENT = {
  bn: {
    backHome: 'হোমে ফিরুন',
    sectionAria: 'খেলার আসর',
    headerTitle: 'খেলার আসর',
    headerTag: 'বুদ্ধি ও সাহিত্যের খেলা',
    authTitle: 'খেলার জন্য লগইন প্রয়োজন',
    authDesc: 'এই গেমগুলো খেলতে আপনার অ্যাকাউন্টে লগইন বা নিবন্ধন করুন।',
    authBtn: 'লগইন / নিবন্ধন করুন',
    tabs: [
      { id: 'xo', label: 'X ও O (টিক-ট্যাক-টো)' },
      { id: 'crossword', label: 'বাংলা শব্দছক' },
      { id: 'sudoku', label: 'সুডোকু' },
      { id: 'quiz', label: 'সাহিত্য কুইজ' },
    ],
    modeSelect: {
      title: 'খেলার ধরন বেছে নিন',
      subtitle: 'এককভাবে খেলতে সিঙ্গেল প্লে অথবা দুইজনে খেলতে ডুও প্লে বেছে নিন।',
      singleTitle: 'সিঙ্গেল প্লে',
      singleDesc: 'কম্পিউটার বা এককভাবে খেলার গেমগুলো দেখুন',
      singleBtn: 'সিঙ্গেল গেমস দেখুন →',
      duoTitle: 'ডুও প্লে',
      duoDesc: 'দুইজন মিলে খেলার গেমগুলো দেখুন (লোকাল ও অনলাইন)',
      duoBtn: 'ডুও গেমস দেখুন →',
      specialBadge: '★ আমাদের বিশেষ খেলা',
      specialTitle: 'সাহিত্য কুইজ',
      specialDesc: 'বাংলা ও ত্রিপুরার সাহিত্য নিয়ে ৫ ধাপের বিশেষ কুইজ খেলুন।',
      specialBtn: 'সাহিত্য কুইজ খেলুন →',
      backToModes: '← ধরন পরিবর্তন',
      backToGameList: '← গেম তালিকায় ফিরুন',
      singleListTitle: 'সিঙ্গেল প্লে গেমস',
      singleListSub: 'এককভাবে খেলার জন্য নিচের যেকোনো একটি গেমে ক্লিক করুন',
      duoListTitle: 'ডুও প্লে গেমস',
      duoListSub: 'দুইজনে খেলার জন্য নিচের যেকোনো একটি গেমে ক্লিক করুন',
      playNow: 'খেলুন →',
      noGames: 'এই বিভাগে বর্তমানে কোনো গেম চালু নেই।',
      gameCards: {
        xo: {
          title: 'X ও O (টিক-ট্যাক-টো)',
          singleDesc: 'কম্পিউটারের বিরুদ্ধে খেলুন',
          duoDesc: 'একই ডিভাইসে বা অনলাইনে ২ জন খেলুন',
        },
        dots: {
          title: 'বিন্দু ও বক্স (Dots & Boxes)',
          singleDesc: 'কম্পিউটারের (AI) বিরুদ্ধে বিন্দু যুক্ত করে বক্স দখল করুন',
          duoDesc: 'বিন্দু যুক্ত করে বক্স দখল করুন — একই ডিভাইস বা অনলাইনে',
        },
        crossword: {
          title: 'বাংলা শব্দছক',
          singleDesc: 'সংকেত দেখে বাংলা অক্ষরে শব্দছক পূরণ করুন',
        },
        sudoku: {
          title: 'সুডোকু (৯×৯)',
          singleDesc: '১ থেকে ৯ সংখ্যা দিয়ে ৯×৯ গ্রিড সমাধান করুন',
        },
      },
    },
    xo: {
      title: 'X ও O খেলা',
      chooseModeTitle: 'খেলার ধরন বেছে নিন',
      chooseModeSub: 'এককভাবে কম্পিউটারের সাথে খেলবেন নাকি দুইজন মিলে?',
      singlePlay: 'সিঙ্গেল প্লে (কম্পিউটার)',
      duoLocal: 'ডুও (একই ডিভাইস)',
      duoOnline: 'ডুও (অনলাইন)',
      changeMode: '← ধরন পরিবর্তন',
      vsCpu: 'সিঙ্গেল প্লে',
      twoPlayer: 'ডুও (লোকাল)',
      online: 'ডুও (অনলাইন)',
      turn: 'চাল:',
      winner: 'বিজয়ী:',
      draw: 'খেলা ড্র হয়েছে!',
      reset: 'নতুন খেলা',
      yourName: 'আপনার নাম (ঐচ্ছিক)',
      createRoom: 'নতুন রুম তৈরি করুন',
      joinCodePlaceholder: 'রুম কোড লিখুন',
      joinRoom: 'যোগ দিন',
      roomCodeLabel: 'রুম কোড:',
      copyCode: 'কোড কপি করুন',
      copied: 'কপি হয়েছে!',
      waitingOpponent: 'দ্বিতীয় খেলোয়াড়ের জন্য অপেক্ষা করা হচ্ছে...',
      yourTurn: 'আপনার চাল',
      opponentTurn: 'প্রতিপক্ষের চাল...',
      youAre: 'আপনি:',
      rematch: 'আবার খেলুন',
      leaveRoom: 'রুম ছাড়ুন',
    },
    dots: {
      title: 'বিন্দু ও বক্স (Dots & Boxes)',
      chooseModeSub: 'একই ডিভাইসে অথবা রুম কোড দিয়ে অনলাইনে ২ জন খেলুন।',
      ruleHint: 'বক্স সম্পূর্ণ করলে আপনি একটি অতিরিক্ত চাল পাবেন!',
      singlePlay: 'সিঙ্গেল প্লে (কম্পিউটার)',
      singlePlayDesc: 'কম্পিউটারের (AI) বিরুদ্ধে খেলুন',
      youLabel: 'আপনি',
      computer: 'কম্পিউটার (AI)',
      duoLocal: 'ডুও (একই ডিভাইস)',
      duoLocalDesc: 'পাশাপাশি বসে পালা করে দাগ টানুন',
      duoOnline: 'ডুও (অনলাইন ২ জন)',
      duoOnlineDesc: 'রুম কোড তৈরি করে বন্ধুর সাথে খেলুন',
      changeMode: '← ধরন পরিবর্তন',
      boardSize: 'বোর্ডের আকার',
      player1: 'খেলোয়াড় ১',
      player2: 'খেলোয়াড় ২',
      youTag: '(আপনি)',
      turn: 'চাল:',
      winner: 'বিজয়ী:',
      draw: 'খেলা ড্র হয়েছে!',
      reset: 'নতুন খেলা',
      createRoom: 'নতুন রুম তৈরি করুন',
      joinCodePlaceholder: 'রুম কোড',
      joinRoom: 'যোগ দিন',
      roomCodeLabel: 'রুম কোড:',
      copyCode: 'কপি করুন',
      copied: 'কপি হয়েছে!',
      waitingOpponent: 'দ্বিতীয় খেলোয়াড়ের জন্য অপেক্ষা করা হচ্ছে...',
      yourTurn: 'আপনার চাল',
      opponentTurn: 'প্রতিপক্ষের চাল...',
      rematch: 'আবার খেলুন',
      leaveRoom: 'রুম ছাড়ুন',
    },
    crossword: {
      title: 'বাংলা শব্দছক',
      subtitle: 'ঘর নির্বাচন করে নিচের অক্ষর থেকে সঠিক অক্ষর বসান অথবা টাইপ করুন',
      acrossTitle: 'পাশাপাশি',
      downTitle: 'উপর-নিচ',
      acrossClues: [
        '১. লেখার উপকরণ (৩ অক্ষর)',
        '৩. চোখ (৩ অক্ষর)',
      ],
      downClues: [
        '১. বলা বা বর্ণনা (৩ অক্ষর)',
        '২. নিমগ্ন বা ডুবে থাকা (৩ অক্ষর)',
      ],
      check: 'যাচাই করুন',
      reveal: 'উত্তর দেখুন',
      reset: 'রিসেট',
      solvedMsg: 'অভিনন্দন! সব শব্দ সঠিক হয়েছে।',
      partialMsg: 'কিছু ঘর এখনো খালি বা ভুল আছে।',
    },
    sudoku: {
      title: 'সুডোকু (৯×৯)',
      subtitle: 'প্রতিটি সারি, স্তম্ভ ও ৩×৩ বক্সে ১ থেকে ৯ পর্যন্ত সংখ্যা একবার করে বসান',
      check: 'যাচাই করুন',
      hint: 'সংকেত',
      reset: 'নতুন করে শুরু',
      solvedMsg: 'দারুণ! সুডোকু সম্পূর্ণ সঠিক হয়েছে।',
      errorMsg: 'লাল চিহ্নিত ঘরে নিয়ম অনুযায়ী ভুল আছে।',
    },
    quiz: {
      title: 'সাহিত্য কুইজ',
      scoreLabel: 'স্কোর:',
      questionLabel: 'প্রশ্ন',
      stageLabel: 'ধাপ',
      next: 'পরবর্তী প্রশ্ন',
      finish: 'ফলাফল দেখুন',
      restart: 'আবার চেষ্টা করুন',
      nextStage: 'পরবর্তী ধাপ',
      passedMsg: 'অভিনন্দন! ৫০% বা তার বেশি সঠিক উত্তর দিয়েছেন — পরবর্তী ধাপ আনলক হয়েছে।',
      allClearedMsg: 'দারুণ! আপনি সব ৫টি ধাপ সফলভাবে সম্পন্ন করেছেন!',
      failedMsg: 'পরবর্তী ধাপে যেতে কমপক্ষে ৫০% সঠিক উত্তর প্রয়োজন। আবার চেষ্টা করুন!',
      noStageQuestions: 'এই ধাপের জন্য এখনো কোনো প্রশ্ন যোগ করা হয়নি।',
      resultTitle: 'কুইজ সম্পন্ন!',
      questions: [
        {
          q: 'ত্রিপুরার রাজবংশের প্রাচীন ইতিহাস কোন গ্রন্থে লিপিবদ্ধ আছে?',
          options: ['রাজমালা', 'চৈতন্যচরিতামৃত', 'মনসামঙ্গল', 'অন্নদামঙ্গল'],
          answer: 0,
        },
        {
          q: '“গীতাঞ্জলি” কাব্যগ্রন্থের জন্য কে নোবেল পুরস্কার লাভ করেন?',
          options: ['কাজী নজরুল ইসলাম', 'রবীন্দ্রনাথ ঠাকুর', 'জীবনানন্দ দাশ', 'মাইকেল মধুসূদন দত্ত'],
          answer: 1,
        },
        {
          q: '“বিদ্রোহী” কবিতার রচয়িতা কে?',
          options: ['সুকান্ত ভট্টাচার্য', 'সত্যেন্দ্রনাথ দত্ত', 'কাজী নজরুল ইসলাম', 'জসীমউদ্দীন'],
          answer: 2,
        },
        {
          q: 'ত্রিপুরার বিখ্যাত প্রাসাদ “উজ্জয়ন্ত প্রাসাদ” কোন শহরে অবস্থিত?',
          options: ['উদয়পুর', 'ধর্মনগর', 'আগরতলা', 'কৈলাসহর'],
          answer: 2,
        },
      ],
    },
  },
  en: {
    backHome: 'Back to Home',
    sectionAria: 'Play Games',
    headerTitle: 'Play Games',
    headerTag: 'Mind & Literary Puzzles',
    authTitle: 'Sign In Required to Play',
    authDesc: 'Please sign in or create an account to play games on Lekhak Darpan.',
    authBtn: 'Sign In / Register',
    tabs: [
      { id: 'xo', label: 'X & O (Tic-Tac-Toe)' },
      { id: 'crossword', label: 'Bengali Crossword' },
      { id: 'sudoku', label: 'Sudoku' },
      { id: 'quiz', label: 'Literature Quiz' },
    ],
    modeSelect: {
      title: 'Choose How You Want to Play',
      subtitle: 'Pick Single Play to browse solo games or Duo Play to play with a friend.',
      singleTitle: 'Single Play',
      singleDesc: 'See all games available to play solo',
      singleBtn: 'Browse Single Games →',
      duoTitle: 'Duo Play',
      duoDesc: 'See games for 2 players (Same Device & Online)',
      duoBtn: 'Browse Duo Games →',
      specialBadge: '★ Our Special Game',
      specialTitle: 'Literature Quiz',
      specialDesc: 'Test your knowledge of Bengali & Tripura literature across 5 stages.',
      specialBtn: 'Play Literature Quiz →',
      backToModes: '← Change Mode',
      backToGameList: '← Back to Games List',
      singleListTitle: 'Single Play Games',
      singleListSub: 'Click on a game below to start playing solo',
      duoListTitle: 'Duo Play Games',
      duoListSub: 'Click on a game below to play with 2 players',
      playNow: 'Play →',
      noGames: 'No games are currently enabled in this mode.',
      gameCards: {
        xo: {
          title: 'X & O (Tic-Tac-Toe)',
          singleDesc: 'Play solo against the computer',
          duoDesc: 'Play on the same device or online with 2 users',
        },
        dots: {
          title: 'Dots & Boxes',
          singleDesc: 'Play solo against Computer (AI) and claim boxes',
          duoDesc: 'Connect dots to claim boxes — same device or online with 2 users',
        },
        crossword: {
          title: 'Bengali Crossword',
          singleDesc: 'Fill the grid with Bengali letters using clues',
        },
        sudoku: {
          title: 'Sudoku (9×9)',
          singleDesc: 'Solve the classic 9×9 number puzzle',
        },
      },
    },
    xo: {
      title: 'X & O Game',
      chooseModeTitle: 'Choose How You Want to Play',
      chooseModeSub: 'Play solo against the computer or challenge another player in Duo mode.',
      singlePlay: 'Single Play (Vs Computer)',
      duoLocal: 'Duo (Same Device)',
      duoOnline: 'Duo (Online 2 Users)',
      changeMode: '← Change Mode',
      vsCpu: 'Single Play',
      twoPlayer: 'Duo (Local)',
      online: 'Duo (Online)',
      turn: 'Turn:',
      winner: 'Winner:',
      draw: "It's a Draw!",
      reset: 'New Game',
      yourName: 'Your Name (optional)',
      createRoom: 'Create Room',
      joinCodePlaceholder: 'Enter Room Code',
      joinRoom: 'Join Room',
      roomCodeLabel: 'Room Code:',
      copyCode: 'Copy Code',
      copied: 'Copied!',
      waitingOpponent: 'Waiting for 2nd player to join...',
      yourTurn: 'Your Turn',
      opponentTurn: "Opponent's Turn...",
      youAre: 'You are:',
      rematch: 'Rematch',
      leaveRoom: 'Leave Room',
    },
    dots: {
      title: 'Dots & Boxes',
      chooseModeSub: 'Play together on the same device or online with a room code.',
      ruleHint: 'Complete a box to score a point and earn an extra turn!',
      singlePlay: 'Single Play (Vs AI)',
      singlePlayDesc: 'Challenge the Computer AI',
      youLabel: 'You',
      computer: 'Computer (AI)',
      duoLocal: 'Duo (Same Device)',
      duoLocalDesc: 'Take turns drawing lines on one screen',
      duoOnline: 'Duo (Online 2 Users)',
      duoOnlineDesc: 'Create or join a room code with a friend',
      changeMode: '← Change Mode',
      boardSize: 'Grid Size',
      player1: 'Player 1',
      player2: 'Player 2',
      youTag: '(You)',
      turn: 'Turn:',
      winner: 'Winner:',
      draw: "It's a Draw!",
      reset: 'New Game',
      createRoom: 'Create Room',
      joinCodePlaceholder: 'Room Code',
      joinRoom: 'Join Room',
      roomCodeLabel: 'Room Code:',
      copyCode: 'Copy Code',
      copied: 'Copied!',
      waitingOpponent: 'Waiting for 2nd player to join...',
      yourTurn: 'Your Turn',
      opponentTurn: "Opponent's Turn...",
      rematch: 'Rematch',
      leaveRoom: 'Leave Room',
    },
    crossword: {
      title: 'Bengali Crossword',
      subtitle: 'Select a cell and pick a Bengali letter below or type directly',
      acrossTitle: 'Across',
      downTitle: 'Down',
      acrossClues: [
        '1. Writing instrument (3 letters)',
        '3. Eye (3 letters)',
      ],
      downClues: [
        '1. Narration / speaking (3 letters)',
        '2. Deeply absorbed (3 letters)',
      ],
      check: 'Check',
      reveal: 'Reveal',
      reset: 'Reset',
      solvedMsg: 'Congratulations! All words are correct.',
      partialMsg: 'Some cells are still empty or incorrect.',
    },
    sudoku: {
      title: 'Sudoku (9×9)',
      subtitle: 'Fill every row, column, and 3×3 box with digits 1–9 without repeats',
      check: 'Check',
      hint: 'Hint',
      reset: 'Reset',
      solvedMsg: 'Well done! Sudoku solved accurately.',
      errorMsg: 'Highlighted cells contain a conflict.',
    },
    quiz: {
      title: 'Literature Quiz',
      scoreLabel: 'Score:',
      questionLabel: 'Question',
      stageLabel: 'Stage',
      next: 'Next Question',
      finish: 'See Results',
      restart: 'Retry Stage',
      nextStage: 'Next Stage',
      passedMsg: 'Stage Passed! You scored 50%+ and unlocked the next stage.',
      allClearedMsg: 'Congratulations! You have completed all 5 stages!',
      failedMsg: 'You need at least 50% correct answers to unlock the next stage. Try again!',
      noStageQuestions: 'No questions added for this stage yet.',
      resultTitle: 'Stage Complete!',
      questions: [
        {
          q: 'Which historic chronicle records the royal dynasty of Tripura?',
          options: ['Rajmala', 'Chaitanya Charitamrita', 'Manasamangal', 'Annadamangal'],
          answer: 0,
        },
        {
          q: 'Who won the Nobel Prize in Literature for "Gitanjali"?',
          options: ['Kazi Nazrul Islam', 'Rabindranath Tagore', 'Jibanananda Das', 'Michael Madhusudan Dutt'],
          answer: 1,
        },
        {
          q: 'Who wrote the iconic Bengali poem "Bidrohi" (The Rebel)?',
          options: ['Sukanta Bhattacharya', 'Satyendranath Dutta', 'Kazi Nazrul Islam', 'Jasimuddin'],
          answer: 2,
        },
        {
          q: 'In which city is Tripura’s famous Ujjayanta Palace located?',
          options: ['Udaipur', 'Dharmanagar', 'Agartala', 'Kailashahar'],
          answer: 2,
        },
      ],
    },
  },
};

const CROSSWORD_SOLUTION = [
  ['ক', 'ল', 'ম'],
  ['থ', null, 'গ'],
  ['ন', 'য়', 'ন'],
];

const CROSSWORD_NUMBERS = {
  '0-0': '১',
  '0-2': '২',
  '2-0': '৩',
};

const CROSSWORD_LETTERS = ['ক', 'ল', 'ম', 'থ', 'গ', 'ন', 'য়'];

const SUDOKU_PUZZLE = [
  [5, 3, 0, 0, 7, 0, 0, 0, 0],
  [6, 0, 0, 1, 9, 5, 0, 0, 0],
  [0, 9, 8, 0, 0, 0, 0, 6, 0],
  [8, 0, 0, 0, 6, 0, 0, 0, 3],
  [4, 0, 0, 8, 0, 3, 0, 0, 1],
  [7, 0, 0, 0, 2, 0, 0, 0, 6],
  [0, 6, 0, 0, 0, 0, 2, 8, 0],
  [0, 0, 0, 4, 1, 9, 0, 0, 5],
  [0, 0, 0, 0, 8, 0, 0, 7, 9],
];

const SUDOKU_SOLUTION = [
  [5, 3, 4, 6, 7, 8, 9, 1, 2],
  [6, 7, 2, 1, 9, 5, 3, 4, 8],
  [1, 9, 8, 3, 4, 2, 5, 6, 7],
  [8, 5, 9, 7, 6, 1, 4, 2, 3],
  [4, 2, 6, 8, 5, 3, 7, 9, 1],
  [7, 1, 3, 9, 2, 4, 8, 5, 6],
  [9, 6, 1, 5, 3, 7, 2, 8, 4],
  [2, 8, 7, 4, 1, 9, 6, 3, 5],
  [3, 4, 5, 2, 8, 6, 1, 7, 9],
];

function GamepadIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="6" width="20" height="12" rx="4" />
      <line x1="6" y1="12" x2="10" y2="12" />
      <line x1="8" y1="10" x2="8" y2="14" />
      <circle cx="15.5" cy="11" r="0.8" fill="currentColor" />
      <circle cx="17.5" cy="13" r="0.8" fill="currentColor" />
    </svg>
  );
}

function CrosswordGame({ labels }) {
  const [grid, setGrid] = useState([
    ['', '', ''],
    ['', null, ''],
    ['', '', ''],
  ]);
  const [selected, setSelected] = useState({ r: 0, c: 0 });
  const [status, setStatus] = useState('');

  function setCell(r, c, val) {
    setGrid((prev) => prev.map((row, ri) => (ri === r ? row.map((cell, ci) => (ci === c ? val : cell)) : row)));
    setStatus('');
  }

  function handleCheck() {
    let allCorrect = true;
    for (let r = 0; r < 3; r += 1) {
      for (let c = 0; c < 3; c += 1) {
        if (CROSSWORD_SOLUTION[r][c] !== null && grid[r][c] !== CROSSWORD_SOLUTION[r][c]) {
          allCorrect = false;
        }
      }
    }
    setStatus(allCorrect ? 'solved' : 'partial');
  }

  function handleReveal() {
    setGrid(CROSSWORD_SOLUTION.map((row) => [...row]));
    setStatus('solved');
  }

  function handleReset() {
    setGrid([
      ['', '', ''],
      ['', null, ''],
      ['', '', ''],
    ]);
    setSelected({ r: 0, c: 0 });
    setStatus('');
  }

  return (
    <div className="ld-game-panel">
      <div className="ld-game-top">
        <div>
          <h3 className="ld-game-title">{labels.title}</h3>
          <p className="ld-game-sub">{labels.subtitle}</p>
        </div>
      </div>

      <div className="ld-cw-layout">
        <div className="ld-cw-left">
          <div className="ld-cw-grid">
            {grid.map((row, r) =>
              row.map((val, c) => {
                if (val === null) {
                  return <div key={`${r}-${c}`} className="ld-cw-block" aria-hidden="true" />;
                }
                const isSelected = selected.r === r && selected.c === c;
                const num = CROSSWORD_NUMBERS[`${r}-${c}`];
                return (
                  <div
                    key={`${r}-${c}`}
                    className={`ld-cw-cell ${isSelected ? 'is-selected' : ''}`}
                    onClick={() => setSelected({ r, c })}
                  >
                    {num && <span className="ld-cw-num">{num}</span>}
                    <input
                      type="text"
                      maxLength={2}
                      value={val}
                      onFocus={() => setSelected({ r, c })}
                      onChange={(e) => setCell(r, c, e.target.value.slice(-1))}
                      aria-label={`${r + 1}-${c + 1}`}
                    />
                  </div>
                );
              })
            )}
          </div>

          <div className="ld-cw-bank">
            {CROSSWORD_LETTERS.map((ch) => (
              <button
                key={ch}
                type="button"
                className="ld-cw-letter-btn"
                onClick={() => setCell(selected.r, selected.c, ch)}
              >
                {ch}
              </button>
            ))}
          </div>
        </div>

        <div className="ld-cw-clues">
          <div>
            <h4>{labels.acrossTitle}</h4>
            <ul>
              {labels.acrossClues.map((clue) => (
                <li key={clue}>{clue}</li>
              ))}
            </ul>
          </div>
          <div>
            <h4>{labels.downTitle}</h4>
            <ul>
              {labels.downClues.map((clue) => (
                <li key={clue}>{clue}</li>
              ))}
            </ul>
          </div>
          <div className="ld-game-actions">
            <button type="button" className="ld-game-btn" onClick={handleCheck}>
              {labels.check}
            </button>
            <button type="button" className="ld-game-btn-secondary" onClick={handleReveal}>
              {labels.reveal}
            </button>
            <button type="button" className="ld-game-btn-secondary" onClick={handleReset}>
              {labels.reset}
            </button>
          </div>
          {status === 'solved' && <p className="ld-game-msg is-ok">{labels.solvedMsg}</p>}
          {status === 'partial' && <p className="ld-game-msg is-err">{labels.partialMsg}</p>}
        </div>
      </div>
    </div>
  );
}

function SudokuGame({ labels }) {
  const [board, setBoard] = useState(() => SUDOKU_PUZZLE.map((r) => [...r]));
  const [checked, setChecked] = useState(false);

  function handleChange(r, c, raw) {
    if (SUDOKU_PUZZLE[r][c] !== 0) return;
    const digit = raw.replace(/[^1-9]/g, '').slice(-1);
    const nextVal = digit ? Number(digit) : 0;
    setBoard((prev) => prev.map((row, ri) => (ri === r ? row.map((v, ci) => (ci === c ? nextVal : v)) : row)));
    setChecked(false);
  }

  function handleHint() {
    for (let r = 0; r < 9; r += 1) {
      for (let c = 0; c < 9; c += 1) {
        if (board[r][c] === 0) {
          setBoard((prev) =>
            prev.map((row, ri) => (ri === r ? row.map((v, ci) => (ci === c ? SUDOKU_SOLUTION[r][c] : v)) : row))
          );
          setChecked(false);
          return;
        }
      }
    }
  }

  function handleReset() {
    setBoard(SUDOKU_PUZZLE.map((r) => [...r]));
    setChecked(false);
  }

  const isSolved = board.every((row, r) => row.every((val, c) => val === SUDOKU_SOLUTION[r][c]));
  const hasConflict = board.some((row, r) =>
    row.some((val, c) => val !== 0 && val !== SUDOKU_SOLUTION[r][c])
  );

  return (
    <div className="ld-game-panel">
      <div className="ld-game-top">
        <div>
          <h3 className="ld-game-title">{labels.title}</h3>
          <p className="ld-game-sub">{labels.subtitle}</p>
        </div>
      </div>

      <div className="ld-sudoku-grid">
        {board.map((row, r) =>
          row.map((val, c) => {
            const isFixed = SUDOKU_PUZZLE[r][c] !== 0;
            const isWrong = checked && val !== 0 && val !== SUDOKU_SOLUTION[r][c];
            return (
              <input
                key={`${r}-${c}`}
                type="text"
                inputMode="numeric"
                maxLength={1}
                readOnly={isFixed}
                value={val === 0 ? '' : val}
                onChange={(e) => handleChange(r, c, e.target.value)}
                className={`ld-sudoku-cell ${isFixed ? 'is-fixed' : ''} ${isWrong ? 'is-wrong' : ''} ${
                  (c + 1) % 3 === 0 && c !== 8 ? 'is-box-right' : ''
                } ${(r + 1) % 3 === 0 && r !== 8 ? 'is-box-bottom' : ''}`}
                aria-label={`Row ${r + 1} Column ${c + 1}`}
              />
            );
          })
        )}
      </div>

      <div className="ld-game-actions">
        <button type="button" className="ld-game-btn" onClick={() => setChecked(true)}>
          {labels.check}
        </button>
        <button type="button" className="ld-game-btn-secondary" onClick={handleHint}>
          {labels.hint}
        </button>
        <button type="button" className="ld-game-btn-secondary" onClick={handleReset}>
          {labels.reset}
        </button>
      </div>

      {checked && isSolved && <p className="ld-game-msg is-ok">{labels.solvedMsg}</p>}
      {checked && !isSolved && hasConflict && <p className="ld-game-msg is-err">{labels.errorMsg}</p>}
    </div>
  );
}

function QuizGame({ labels, user = null, token = '' }) {
  const [currentStage, setCurrentStage] = useState(1);
  const [unlockedStage, setUnlockedStage] = useState(() => Number(user?.quizUnlockedStage) || 1);
  const [index, setIndex] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    const serverStage = Number(user?.quizUnlockedStage) || 1;
    setUnlockedStage((prev) => Math.max(prev, serverStage));
  }, [user?.quizUnlockedStage]);

  const stageQuestions = labels.questions.filter(
    (q) => (Number(q.stage) || 1) === currentStage
  );
  const current = stageQuestions[index];
  const total = stageQuestions.length;
  const percentage = total > 0 ? Math.round((score / total) * 100) : 0;
  const passed = total > 0 && score / total >= 0.5;

  function resetStageState() {
    setIndex(0);
    setSelectedOpt(null);
    setScore(0);
    setFinished(false);
  }

  function handleSelectStage(stageNum) {
    if (stageNum > unlockedStage) return;
    setCurrentStage(stageNum);
    resetStageState();
  }

  function handleSelect(optIndex) {
    if (selectedOpt !== null) return;
    setSelectedOpt(optIndex);
    if (optIndex === current.answer) {
      setScore((s) => s + 1);
    }
  }

  async function handleNext() {
    if (index + 1 < stageQuestions.length) {
      setIndex((i) => i + 1);
      setSelectedOpt(null);
      return;
    }

    setFinished(true);
    const stagePassed = total > 0 && score / total >= 0.5;
    if (stagePassed && currentStage >= unlockedStage && unlockedStage < 5) {
      setUnlockedStage(Math.min(5, currentStage + 1));
    }

    if (token && total > 0) {
      try {
        const res = await fetch(`${API_BASE}/api/games/quiz/complete-stage`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ stage: currentStage, score, total }),
        });
        const json = await res.json();
        if (res.ok && json.quizUnlockedStage) {
          setUnlockedStage((prev) => Math.max(prev, Number(json.quizUnlockedStage) || 1));
        }
      } catch {
        // Keep local unlocked state if offline
      }
    }
  }

  function handleRestart() {
    resetStageState();
  }

  return (
    <div className="ld-game-panel">
      <div className="ld-game-top">
        <h3 className="ld-game-title">{labels.title}</h3>
        <span className="ld-quiz-score">
          {labels.scoreLabel} {score}/{total}
        </span>
      </div>

      <div className="ld-quiz-stages" role="tablist" aria-label="Quiz stages">
        {[1, 2, 3, 4, 5].map((st) => {
          const isLocked = st > unlockedStage;
          const isActive = st === currentStage;
          return (
            <button
              key={st}
              type="button"
              disabled={isLocked}
              className={`ld-game-pill ${isActive ? 'is-active' : ''} ${
                isLocked ? 'is-locked' : ''
              }`}
              onClick={() => handleSelectStage(st)}
            >
              {isLocked ? '🔒 ' : ''}
              {labels.stageLabel} {st}
            </button>
          );
        })}
      </div>

      {total === 0 ? (
        <p className="ld-quiz-progress">{labels.noStageQuestions}</p>
      ) : finished ? (
        <div className="ld-quiz-done">
          <h4>{labels.resultTitle}</h4>
          <p>
            {labels.scoreLabel} <strong>{score}</strong> / {total} ({percentage}%)
          </p>
          <p className={`ld-game-msg ${passed ? 'is-ok' : 'is-err'}`}>
            {passed
              ? currentStage === 5
                ? labels.allClearedMsg
                : labels.passedMsg
              : labels.failedMsg}
          </p>
          <div className="ld-quiz-done-actions">
            <button type="button" className="ld-game-btn is-secondary" onClick={handleRestart}>
              {labels.restart}
            </button>
            {passed && currentStage < 5 && (
              <button
                type="button"
                className="ld-game-btn"
                onClick={() => handleSelectStage(currentStage + 1)}
              >
                {labels.nextStage} ({labels.stageLabel} {currentStage + 1}) →
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="ld-quiz-body">
          <p className="ld-quiz-progress">
            {labels.stageLabel} {currentStage} · {labels.questionLabel} {index + 1} / {total}
          </p>
          <h4 className="ld-quiz-q">{current.q}</h4>

          <div className="ld-quiz-options">
            {current.options.map((opt, optIdx) => {
              let stateClass = '';
              if (selectedOpt !== null) {
                if (optIdx === current.answer) stateClass = 'is-correct';
                else if (optIdx === selectedOpt) stateClass = 'is-wrong';
              }
              return (
                <button
                  key={opt}
                  type="button"
                  className={`ld-quiz-opt ${stateClass}`}
                  onClick={() => handleSelect(optIdx)}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {selectedOpt !== null && (
            <button type="button" className="ld-game-btn" onClick={handleNext}>
              {index + 1 < total ? labels.next : labels.finish}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default function GamesSection({
  langCode = 'bn',
  onBackHome,
  user = null,
  token = '',
  onOpenAuth,
}) {
  const t = CONTENT[langCode] || CONTENT.bn;
  const [playMode, setPlayMode] = useState(null); // null | 'single' | 'duo' | 'special'
  const [selectedGame, setSelectedGame] = useState(null); // null | 'xo' | 'crossword' | 'sudoku'
  const [enabledGames, setEnabledGames] = useState(null);
  const [remoteQuestions, setRemoteQuestions] = useState(null);

  useEffect(() => {
    let cancelled = false;
    const loadGamesConfig = () => {
      fetch(`${API_BASE}/api/games`, { cache: 'no-store' })
        .then((res) => (res.ok ? res.json() : null))
        .then((json) => {
          if (!cancelled && json) {
            if (json.enabledGames) setEnabledGames(json.enabledGames);
            if (Array.isArray(json.quizQuestions)) setRemoteQuestions(json.quizQuestions);
          }
        })
        .catch(() => {
          // Keep built-in defaults if backend is unavailable
        });
    };

    loadGamesConfig();

    const onFocus = () => loadGamesConfig();
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') loadGamesConfig();
    };
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      cancelled = true;
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  const isGameEnabled = (id) => !enabledGames || enabledGames[id] !== false;
  const singleGames = ['xo', 'dots', 'crossword', 'sudoku'].filter(isGameEnabled);
  const duoGames = ['xo', 'dots'].filter(isGameEnabled);
  const quizEnabled = isGameEnabled('quiz');

  const activeModeGames = playMode === 'single' ? singleGames : playMode === 'duo' ? duoGames : [];
  const activeSelectedGame =
    selectedGame && activeModeGames.includes(selectedGame) ? selectedGame : null;

  const quizLabels =
    remoteQuestions && remoteQuestions.length > 0
      ? {
          ...t.quiz,
          questions: remoteQuestions.map((item) => ({
            ...(item[langCode] || item.en || item.bn),
            stage: Number(item.stage) || 1,
          })),
        }
      : t.quiz;

  return (
    <section id="games" className="ld-games-section" aria-label={t.sectionAria}>
      <div className="ld-container">
        {onBackHome && (
          <div className="ld-games-topbar">
            <button type="button" className="ld-games-back-btn" onClick={onBackHome}>
              ← {t.backHome}
            </button>
          </div>
        )}
        <div className="ld-games-card">
          <header className="ld-games-header">
            <div className="ld-games-title-wrap">
              <span className="ld-games-icon">
                <GamepadIcon />
              </span>
              <h2 className="ld-games-heading">{t.headerTitle}</h2>
            </div>
            <span className="ld-games-tag">{t.headerTag}</span>
          </header>

          <div className="ld-games-body">
            {!user ? (
              <div className="ld-games-auth-gate">
                <h3>{t.authTitle}</h3>
                <p>{t.authDesc}</p>
                <button type="button" className="ld-game-btn" onClick={onOpenAuth}>
                  {t.authBtn}
                </button>
              </div>
            ) : !playMode ? (
              <div className="ld-mode-hub">
                <div className="ld-mode-select-panel">
                  <div className="ld-mode-select-head">
                    <h3>{t.modeSelect.title}</h3>
                    <p>{t.modeSelect.subtitle}</p>
                  </div>
                  <div className="ld-mode-cards">
                    <button
                      type="button"
                      className="ld-mode-card"
                      onClick={() => {
                        setPlayMode('single');
                        setSelectedGame(null);
                      }}
                    >
                      <span className="ld-mode-card-title">{t.modeSelect.singleTitle}</span>
                      <span className="ld-mode-card-desc">{t.modeSelect.singleDesc}</span>
                      <span className="ld-mode-card-cta">{t.modeSelect.singleBtn}</span>
                    </button>

                    <button
                      type="button"
                      className="ld-mode-card is-duo"
                      onClick={() => {
                        setPlayMode('duo');
                        setSelectedGame(null);
                      }}
                    >
                      <span className="ld-mode-card-title">{t.modeSelect.duoTitle}</span>
                      <span className="ld-mode-card-desc">{t.modeSelect.duoDesc}</span>
                      <span className="ld-mode-card-cta">{t.modeSelect.duoBtn}</span>
                    </button>
                  </div>
                </div>

                {quizEnabled && (
                  <div className="ld-special-game-card">
                    <div className="ld-special-game-info">
                      <span className="ld-special-badge">{t.modeSelect.specialBadge}</span>
                      <h3>{t.modeSelect.specialTitle}</h3>
                      <p>{t.modeSelect.specialDesc}</p>
                    </div>
                    <button
                      type="button"
                      className="ld-game-btn"
                      onClick={() => {
                        setPlayMode('special');
                        setSelectedGame(null);
                      }}
                    >
                      {t.modeSelect.specialBtn}
                    </button>
                  </div>
                )}
              </div>
            ) : playMode === 'special' ? (
              <>
                <div className="ld-games-subnav">
                  <button
                    type="button"
                    className="ld-game-pill"
                    onClick={() => {
                      setPlayMode(null);
                      setSelectedGame(null);
                    }}
                  >
                    {t.modeSelect.backToModes}
                  </button>
                  <span className="ld-special-badge">{t.modeSelect.specialBadge}</span>
                </div>
                {quizEnabled && <QuizGame labels={quizLabels} user={user} token={token} />}
              </>
            ) : !activeSelectedGame ? (
              <div className="ld-game-panel">
                <div className="ld-games-subnav">
                  <button
                    type="button"
                    className="ld-game-pill"
                    onClick={() => {
                      setPlayMode(null);
                      setSelectedGame(null);
                    }}
                  >
                    {t.modeSelect.backToModes}
                  </button>
                </div>

                <div className="ld-mode-select-head">
                  <h3>
                    {playMode === 'single'
                      ? t.modeSelect.singleListTitle
                      : t.modeSelect.duoListTitle}
                  </h3>
                  <p>
                    {playMode === 'single'
                      ? t.modeSelect.singleListSub
                      : t.modeSelect.duoListSub}
                  </p>
                </div>

                {activeModeGames.length === 0 ? (
                  <p className="ld-game-sub">{t.modeSelect.noGames}</p>
                ) : (
                  <div className="ld-game-list-grid">
                    {activeModeGames.map((gameId, idx) => {
                      const info = t.modeSelect.gameCards[gameId];
                      const num =
                        langCode === 'bn'
                          ? String(idx + 1).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d])
                          : String(idx + 1);
                      const desc =
                        playMode === 'duo'
                          ? info.duoDesc || info.singleDesc
                          : info.singleDesc;
                      return (
                        <button
                          key={gameId}
                          type="button"
                          className="ld-game-list-card"
                          onClick={() => setSelectedGame(gameId)}
                        >
                          <span className="ld-game-list-title">{`${num}. ${info.title}`}</span>
                          <span className="ld-game-list-desc">{desc}</span>
                          <span className="ld-game-list-cta">{t.modeSelect.playNow}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : (
              <>
                <div className="ld-games-subnav">
                  <button
                    type="button"
                    className="ld-game-pill"
                    onClick={() => setSelectedGame(null)}
                  >
                    {t.modeSelect.backToGameList}
                  </button>
                  <button
                    type="button"
                    className="ld-game-pill"
                    onClick={() => {
                      setPlayMode(null);
                      setSelectedGame(null);
                    }}
                  >
                    {t.modeSelect.backToModes}
                  </button>
                </div>

                {activeSelectedGame === 'xo' && (
                  <XoGame
                    key={playMode}
                    labels={t.xo}
                    user={user}
                    token={token}
                    initialMode={playMode === 'single' ? 'cpu' : null}
                    allowedModes={playMode === 'single' ? ['cpu'] : ['local', 'online']}
                  />
                )}
                {activeSelectedGame === 'dots' && (
                  <DotsAndBoxesGame
                    key={playMode}
                    labels={t.dots}
                    user={user}
                    token={token}
                    initialMode={playMode === 'single' ? 'cpu' : null}
                    allowedModes={playMode === 'single' ? ['cpu'] : ['local', 'online']}
                  />
                )}
                {activeSelectedGame === 'crossword' && <CrosswordGame labels={t.crossword} />}
                {activeSelectedGame === 'sudoku' && <SudokuGame labels={t.sudoku} />}
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
