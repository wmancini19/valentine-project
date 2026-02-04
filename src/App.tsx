import { useLayoutEffect, useRef, useState } from "react";
import "./styles.css";

import img0 from "./assets/1.jpg";
import img1 from "./assets/2.jpg";
import img2 from "./assets/durag.jpg";
import img3 from "./assets/3.jpg";
import img4 from "./assets/5.jpg";
import img5 from "./assets/hoe.jpg";
import img6 from "./assets/8.jpg";
import img7 from "./assets/hockey.jpg";

import bigMusic from "./assets/starman.mp3";

const phrases = [
  "No",
  "You sure?",
  "You really sure??",
  "Are we deadass right now?",
  "Fine! I'll ask Yoshi...",
  "Hoe!!!",
  "Exit",
];

const phraseImages = [img0, img1, img2, img3, img4, img5, img6];

function App() {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [noCount, setNoCount] = useState(0);
  const [yesPressed, setYesPressed] = useState(false);

  const lastIndex = phrases.length - 1;
  const phrasesCompleted = noCount >= lastIndex;

  const yesButtonSize = noCount * 35 + 16;

  // Start overlap at "You sure?"
  const overlapStartIndex = phrases.indexOf("You sure?"); // 1
  const shouldOverlap = noCount >= overlapStartIndex;

  // Measure No button width so "quarter overlap" is exact
  const noBtnRef = useRef<HTMLButtonElement | null>(null);
  const [noBtnWidth, setNoBtnWidth] = useState(0);

  // Re-measure whenever the No text changes (i.e., noCount changes)
  useLayoutEffect(() => {
    if (noBtnRef.current) {
      setNoBtnWidth(noBtnRef.current.offsetWidth);
    }
  }, [noCount]);

  // Overlap progression: 10%, 25%, 40%, 55%, 70%, 100%
  const overlapSteps = [0.15, 0.3, 0.45, 0.6, 0.75, 1];

  // Which step are we on since overlap started?
  const stepIndex = noCount - overlapStartIndex;

  // Pick fraction from the table (clamped)
  const overlapFraction = shouldOverlap
    ? overlapSteps[Math.min(Math.max(stepIndex, 0), overlapSteps.length - 1)]
    : 0;

  // Convert fraction to pixels of the No button width
  const overlapPx = noBtnWidth * overlapFraction;

  function handleNoClick() {
    setNoCount((prev) => Math.min(prev + 1, lastIndex));
  }

  function getNoButtonText() {
    return phrases[Math.min(noCount, lastIndex)];
  }

  function handleYesClick() {
    if (!phrasesCompleted) return;

    if (audioRef.current) {
      audioRef.current.volume = 0.5;
      audioRef.current.play().catch(() => {});
    }

    setYesPressed(true);
  }

  const currentIndex = Math.min(noCount, lastIndex);
  const currentImageSrc = yesPressed ? img7 : phraseImages[currentIndex];

  return (
    <div className={`App ${phrasesCompleted || yesPressed ? "centered" : ""}`}>
      <audio ref={audioRef} src={bigMusic} loop />
      <div className={`imageFrame ${yesPressed ? "finalSpacing" : ""}`}>
        <img className="stateImage" src={currentImageSrc} alt="state" />
      </div>

      {yesPressed ? (
        <>
          <div className="valentineTextYes">YAY!!!</div>
        </>
      ) : (
        <>
          <div className="valentineText">Nevena, will you be my valentine?</div>

          <div className="buttonRow">
            <button
              className="yesButton"
              style={{
                fontSize: yesButtonSize,

                // ✅ border-radius scales with size (caps so it doesn't get silly)
                borderRadius: `${Math.min(10 + noCount * 3, 48)}px`,

                marginRight: phrasesCompleted
                  ? "0px"
                  : shouldOverlap
                  ? `-${overlapPx}px`
                  : "12px",

                zIndex: 2,
              }}
              onClick={handleYesClick}
              disabled={!phrasesCompleted}
              title={
                phrasesCompleted
                  ? "You made it!"
                  : "You have to click No a few more times..."
              }
            >
              Yes
            </button>

            {/* ✅ At the end, No disappears completely */}
            {!phrasesCompleted && (
              <button
                ref={noBtnRef}
                onClick={handleNoClick}
                className="noButton"
              >
                {getNoButtonText()}
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default App;
