import { motion } from "framer-motion";
import { getEarthStage } from "@/lib/breathewise-data";

interface EarthIllustrationProps {
  scorePct: number;
  size?: "hero" | "compact";
}

export function EarthIllustration({ scorePct, size = "hero" }: EarthIllustrationProps) {
  const { stage } = getEarthStage(scorePct);
  const isCompact = size === "compact";

  // Stage-driven palette (hand-drawn editorial tones)
  const oceanFill =
    stage === 1 ? "#A7BDC4" : stage === 2 ? "#B2D2DC" : stage === 3 ? "#B9DCE5" : "#9FD4E4";
  const landFill =
    stage === 1 ? "#9EB096" : stage === 2 ? "#A8C3A0" : stage === 3 ? "#8AB584" : "#6FA672";
  const landHighlight =
    stage === 1 ? "#B2C1AA" : stage === 2 ? "#BDD4B4" : stage === 3 ? "#A8C3A0" : "#8CC48B";
  const cloudFill =
    stage === 1 ? "#C7C8C2" : stage === 2 ? "#DDE2DC" : stage === 3 ? "#F4F6F1" : "#FFFFFF";
  const cheekFill = stage === 1 ? "#DC8E83" : "#E9B6A5";

  return (
    <div
      className={
        isCompact
          ? "relative mx-auto flex h-36 w-48 items-center justify-center select-none"
          : "relative mx-auto flex h-64 w-full max-w-[360px] items-center justify-center select-none sm:h-72"
      }
      aria-label={`Illustrated Earth character at recovery stage ${stage} of 4`}
    >
      <svg
        viewBox="0 0 360 280"
        className="h-full w-full overflow-visible"
        role="img"
        aria-hidden="false"
      >
        <defs>
          <radialGradient id="earthGlow" cx="50%" cy="50%" r="50%">
            <stop
              offset="0%"
              stopColor={stage >= 3 ? "#F3D77A" : stage === 2 ? "#B9DCE5" : "#D6D5CE"}
              stopOpacity={stage === 4 ? "0.45" : "0.28"}
            />
            <stop offset="100%" stopColor="#FAF7EF" stopOpacity="0" />
          </radialGradient>
          <clipPath id="earthClip">
            <circle cx="180" cy="148" r="76" />
          </clipPath>
        </defs>

        {/* Soft organic halo */}
        <circle cx="180" cy="148" r="118" fill="url(#earthGlow)" />

        {/* Stage 3 & 4 Sunshine */}
        {stage >= 3 && (
          <motion.g
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1, rotate: stage === 4 ? 360 : 0 }}
            transition={{
              opacity: { duration: 0.6 },
              rotate: { duration: 48, repeat: Infinity, ease: "linear" },
            }}
            style={{ originX: "294px", originY: "56px" }}
          >
            <circle cx="294" cy="56" r={stage === 4 ? 24 : 18} fill="#F3D77A" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <line
                key={deg}
                x1="294"
                y1="24"
                x2="294"
                y2={stage === 4 ? "14" : "18"}
                stroke="#E8C252"
                strokeWidth="3"
                strokeLinecap="round"
                transform={`rotate(${deg} 294 56)`}
              />
            ))}
          </motion.g>
        )}

        {/* Drifting clouds */}
        <motion.g
          animate={{ x: [0, 10, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        >
          <path
            d="M42 74 C42 63 54 57 64 62 C70 52 88 53 92 65 C101 66 105 76 99 83 C95 88 50 88 45 84 C41 81 42 77 42 74 Z"
            fill={cloudFill}
            stroke="#355E45"
            strokeOpacity="0.18"
            strokeWidth="1.5"
          />
        </motion.g>
        <motion.g
          animate={{ x: [0, -9, 0] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        >
          <path
            d="M258 106 C258 98 267 93 275 97 C280 89 294 90 298 99 C305 100 308 108 303 114 C299 118 264 118 260 114 Z"
            fill={cloudFill}
            stroke="#355E45"
            strokeOpacity="0.16"
            strokeWidth="1.5"
          />
        </motion.g>

        {/* Stage 1 & 2 Pollution puffs & tiny factory/exhaust cues */}
        {stage <= 2 && (
          <motion.g
            animate={{ y: [0, -5, 0], opacity: [0.75, 1, 0.75] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
          >
            {/* Tiny factory stack on bottom-left */}
            <rect x="44" y="198" width="26" height="24" rx="3" fill="#D2CFC7" stroke="#355E45" strokeWidth="1.8" />
            <rect x="50" y="182" width="7" height="16" rx="1.5" fill="#BDB9AF" stroke="#355E45" strokeWidth="1.5" />
            <circle cx="55" cy="172" r="5" fill="#B8B9B2" opacity={stage === 1 ? 0.85 : 0.45} />
            <circle cx="63" cy="162" r="7" fill="#C4C5BE" opacity={stage === 1 ? 0.75 : 0.35} />
            {stage === 1 && (
              <>
                {/* Tiny exhaust cloud on right */}
                <rect x="284" y="206" width="28" height="14" rx="4" fill="#DC8E83" stroke="#355E45" strokeWidth="1.8" />
                <circle cx="291" cy="221" r="4" fill="#355E45" />
                <circle cx="305" cy="221" r="4" fill="#355E45" />
                <circle cx="320" cy="208" r="5" fill="#B8B9B2" opacity="0.8" />
                <circle cx="330" cy="200" r="6.5" fill="#C7C8C2" opacity="0.7" />
              </>
            )}
          </motion.g>
        )}

        {/* Stage 3 & 4 Flying birds */}
        {stage >= 3 && (
          <motion.g
            animate={{ x: [0, 14, 0], y: [0, -6, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            stroke="#355E45"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          >
            <path d="M84 44 Q90 36 96 44 Q102 36 108 44" />
            <path d="M114 58 Q119 52 124 58 Q129 52 134 58" />
          </motion.g>
        )}

        {/* Main Floating Earth Character */}
        <motion.g
          animate={{ y: [0, -7, 0] }}
          transition={{ duration: 4.4, repeat: Infinity, ease: "easeInOut" }}
        >
          {/* Planet Base */}
          <circle cx="180" cy="148" r="76" fill={oceanFill} stroke="#355E45" strokeWidth="2.8" />

          {/* Continents inside clip */}
          <g clipPath="url(#earthClip)">
            <path
              d="M118 112 C136 102 158 106 164 122 C170 138 152 152 138 158 C122 164 108 148 110 130 Z"
              fill={landFill}
            />
            <path
              d="M196 92 C216 88 242 100 248 122 C252 138 234 150 220 144 C206 138 190 120 196 92 Z"
              fill={landFill}
            />
            <path
              d="M148 182 C168 172 204 176 220 194 C232 208 214 226 184 226 C158 226 136 208 148 182 Z"
              fill={landHighlight}
            />
          </g>

          {/* Tiny houses & trees sprouting on top of Earth in stages 2-4 */}
          {stage >= 2 && (
            <motion.g
              animate={{ rotate: [-2, 2, -2] }}
              transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
              style={{ originX: "180px", originY: "72px" }}
            >
              {/* Sprout leaf */}
              <path d="M180 72 L180 54" stroke="#355E45" strokeWidth="2.4" strokeLinecap="round" />
              <path d="M180 60 C170 50 158 54 162 63 C166 69 175 66 180 60 Z" fill="#A8C3A0" stroke="#355E45" strokeWidth="1.6" />
              <path d="M180 56 C190 45 202 49 198 58 C194 64 185 62 180 56 Z" fill="#7FB07A" stroke="#355E45" strokeWidth="1.6" />
            </motion.g>
          )}

          {/* Tiny cozy house on Earth curve (Stage 3-4) */}
          {stage >= 3 && (
            <g transform="translate(214, 72) rotate(22)">
              <rect x="0" y="8" width="16" height="12" rx="2" fill="#FAF7EF" stroke="#355E45" strokeWidth="1.6" />
              <path d="M-2 9 L8 0 L18 9 Z" fill="#E9B6A5" stroke="#355E45" strokeWidth="1.6" strokeLinejoin="round" />
              <rect x="6" y="13" width="4" height="7" rx="1" fill="#355E45" />
            </g>
          )}

          {/* Blooming flowers around Earth (Stage 3-4) */}
          {stage >= 3 && (
            <>
              <g transform="translate(86, 172)">
                <circle cx="0" cy="-6" r="4" fill="#F3D77A" />
                <circle cx="6" cy="0" r="4" fill="#F3D77A" />
                <circle cx="0" cy="6" r="4" fill="#F3D77A" />
                <circle cx="-6" cy="0" r="4" fill="#F3D77A" />
                <circle cx="0" cy="0" r="3.5" fill="#E9B6A5" />
              </g>
              {stage === 4 && (
                <g transform="translate(274, 170)">
                  <circle cx="0" cy="-6" r="4.2" fill="#E9B6A5" />
                  <circle cx="6" cy="0" r="4.2" fill="#E9B6A5" />
                  <circle cx="0" cy="6" r="4.2" fill="#E9B6A5" />
                  <circle cx="-6" cy="0" r="4.2" fill="#E9B6A5" />
                  <circle cx="0" cy="0" r="3.5" fill="#F3D77A" />
                </g>
              )}
            </>
          )}

          {/* Expressive Face */}
          {/* Cheeks */}
          <ellipse cx="144" cy="160" rx="10" ry="6" fill={cheekFill} opacity={stage === 1 ? 0.65 : 0.45} />
          <ellipse cx="216" cy="160" rx="10" ry="6" fill={cheekFill} opacity={stage === 1 ? 0.65 : 0.45} />

          {/* Eyes by stage */}
          {stage === 1 && (
            <>
              {/* Tired worried eyes */}
              <path d="M148 134 L162 139" stroke="#355E45" strokeWidth="2.4" strokeLinecap="round" />
              <path d="M212 134 L198 139" stroke="#355E45" strokeWidth="2.4" strokeLinecap="round" />
              <circle cx="156" cy="147" r="5" fill="#355E45" />
              <circle cx="154.5" cy="145.5" r="1.6" fill="#FAF7EF" />
              <circle cx="204" cy="147" r="5" fill="#355E45" />
              <circle cx="202.5" cy="145.5" r="1.6" fill="#FAF7EF" />
              {/* Concerned mouth */}
              <path d="M170 168 Q180 160 190 168" stroke="#355E45" strokeWidth="2.8" strokeLinecap="round" fill="none" />
              {/* Thermometer */}
              <g transform="translate(188, 164) rotate(24)">
                <rect x="0" y="-3.5" width="32" height="7" rx="3.5" fill="#FAF7EF" stroke="#355E45" strokeWidth="1.6" />
                <rect x="14" y="-1.5" width="14" height="3" rx="1.5" fill="#DC8E83" />
                <circle cx="28" cy="0" r="4.5" fill="#DC8E83" stroke="#355E45" strokeWidth="1.4" />
              </g>
              {/* Forehead cooling patch */}
              <rect x="166" y="102" width="28" height="12" rx="3" fill="#B9DCE5" stroke="#355E45" strokeWidth="1.4" />
            </>
          )}

          {stage === 2 && (
            <>
              {/* Hopeful eyes */}
              <circle cx="156" cy="146" r="5.5" fill="#355E45" />
              <circle cx="154" cy="144" r="1.8" fill="#FAF7EF" />
              <circle cx="204" cy="146" r="5.5" fill="#355E45" />
              <circle cx="202" cy="144" r="1.8" fill="#FAF7EF" />
              {/* Gentle small smile */}
              <path d="M172 164 Q180 170 188 164" stroke="#355E45" strokeWidth="2.8" strokeLinecap="round" fill="none" />
            </>
          )}

          {stage === 3 && (
            <>
              {/* Bright happy eyes */}
              <circle cx="156" cy="145" r="5.8" fill="#355E45" />
              <circle cx="154" cy="143" r="2" fill="#FAF7EF" />
              <circle cx="204" cy="145" r="5.8" fill="#355E45" />
              <circle cx="202" cy="143" r="2" fill="#FAF7EF" />
              {/* Warm smile */}
              <path d="M168 162 Q180 175 192 162" stroke="#355E45" strokeWidth="2.8" strokeLinecap="round" fill="none" />
            </>
          )}

          {stage === 4 && (
            <>
              {/* Joyful curved eyes */}
              <path d="M148 148 Q156 138 164 148" stroke="#355E45" strokeWidth="3" strokeLinecap="round" fill="none" />
              <path d="M196 148 Q204 138 212 148" stroke="#355E45" strokeWidth="3" strokeLinecap="round" fill="none" />
              {/* Big beaming smile */}
              <path d="M166 161 Q180 178 194 161 Z" fill="#DC8E83" stroke="#355E45" strokeWidth="2.2" strokeLinejoin="round" />
              {/* Sparkles */}
              <path d="M104 114 L108 104 L112 114 L122 118 L112 122 L108 132 L104 122 L94 118 Z" fill="#F3D77A" />
              <path d="M248 134 L251 127 L254 134 L261 137 L254 140 L251 147 L248 140 L241 137 Z" fill="#F3D77A" />
            </>
          )}
        </motion.g>

        {/* Soft ground shadow */}
        <ellipse cx="180" cy="242" rx="68" ry="10" fill="#355E45" opacity="0.1" />
      </svg>
    </div>
  );
}