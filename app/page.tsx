"use client";

import { useEffect } from "react";
import Script from "next/script";

declare global {
  interface Window {
    initGame?: () => void;
  }
}

export default function Home() {
  useEffect(() => {
    if (window.initGame) {
      window.initGame();
    }
  }, []);

  return (
    <div id="gameWrapper">
      <canvas id="game" width={400} height={250} />
      <div id="mobileControls">
        <div className="ctrl-group ctrl-left">
          <button id="btnLeft" aria-label="Left">
            ◀
          </button>
          <button id="btnRight" aria-label="Right">
            ▶
          </button>
        </div>
        <div className="ctrl-group ctrl-right">
          <button id="btnJump" aria-label="Jump">
            JUMP
          </button>
        </div>
      </div>
      <Script
        src="/game.js"
        strategy="afterInteractive"
        onLoad={() => {
          if (window.initGame) {
            window.initGame();
          }
        }}
      />
    </div>
  );
}
