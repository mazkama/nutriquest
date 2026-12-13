import * as React from "react";
import Image from "next/image";

export function NutriLogo({ className = "h-12 w-12" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-label="Logo NutriQuest"
    >
      <circle cx="32" cy="32" r="30" fill="#55A66F" />
      <circle cx="32" cy="34" r="21" fill="#FFF9ED" />
      <circle
        cx="32"
        cy="34"
        r="16"
        stroke="#A8D5A2"
        strokeWidth="2.5"
        strokeDasharray="4 3"
      />
      {/* Leaf crown */}
      <path
        d="M32 10C28 6 22 7 20 12C25 14 29 13 32 10Z"
        fill="#FFD166"
      />
      <path
        d="M32 10C36 6 42 7 44 12C39 14 35 13 32 10Z"
        fill="#A8D5A2"
      />
      {/* Cute food shapes on plate */}
      <circle cx="26" cy="32" r="5" fill="#FFA94D" />
      <circle cx="38" cy="31" r="4.5" fill="#55A66F" />
      <path d="M25 40C28 44 36 44 39 40Z" fill="#FFD166" />
    </svg>
  );
}

export function MotherAndToddlerIllustration({
  className = "w-full max-w-sm",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 360 280"
      fill="none"
      className={className}
      aria-label="Ilustrasi Ibu dan Balita Bahagia Bersama Piring Sehat"
    >
      {/* Soft warm backdrop blob */}
      <ellipse cx="180" cy="150" rx="150" ry="110" fill="#A8D5A2" fillOpacity="0.32" />
      <circle cx="72" cy="80" r="24" fill="#FFD166" fillOpacity="0.5" />
      <circle cx="295" cy="95" r="18" fill="#F7C8C8" fillOpacity="0.65" />

      {/* Mother */}
      <path
        d="M84 122C84 95 104 74 130 74C156 74 176 95 176 122V156H84V122Z"
        fill="#3B4D3E"
      />
      {/* Mother body */}
      <path
        d="M78 242C78 195 100 170 130 170C160 170 182 195 182 242H78Z"
        fill="#55A66F"
      />
      {/* Mother collar */}
      <path d="M114 170L130 188L146 170H114Z" fill="#FFF9ED" />
      {/* Mother head */}
      <circle cx="130" cy="126" r="34" fill="#F6C8A5" />
      {/* Mother hair bangs */}
      <path
        d="M96 118C104 94 156 94 164 118C148 106 112 106 96 118Z"
        fill="#3B4D3E"
      />
      {/* Mother eyes & smile */}
      <circle cx="118" cy="126" r="3.5" fill="#26352B" />
      <circle cx="142" cy="126" r="3.5" fill="#26352B" />
      <circle cx="111" cy="134" r="5" fill="#F7C8C8" fillOpacity="0.8" />
      <circle cx="149" cy="134" r="5" fill="#F7C8C8" fillOpacity="0.8" />
      <path
        d="M121 139C125 145 135 145 139 139"
        stroke="#26352B"
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* Toddler */}
      <path
        d="M196 242C196 205 212 186 238 186C264 186 280 205 280 242H196Z"
        fill="#FFA94D"
      />
      <circle cx="238" cy="152" r="28" fill="#F8D2B4" />
      {/* Toddler tuft */}
      <path
        d="M226 125C232 114 246 114 250 126C242 123 232 123 226 125Z"
        fill="#3B4D3E"
      />
      {/* Toddler eyes & smile */}
      <circle cx="228" cy="152" r="3.2" fill="#26352B" />
      <circle cx="248" cy="152" r="3.2" fill="#26352B" />
      <circle cx="221" cy="160" r="4.5" fill="#F7C8C8" />
      <circle cx="255" cy="160" r="4.5" fill="#F7C8C8" />
      <path
        d="M231 163C234 168 242 168 245 163"
        stroke="#26352B"
        strokeWidth="2.8"
        strokeLinecap="round"
      />

      {/* Healthy Plate Held in Front */}
      <ellipse cx="188" cy="228" rx="52" ry="26" fill="#FFFFFF" stroke="#55A66F" strokeWidth="4" />
      <ellipse cx="188" cy="228" rx="40" ry="18" fill="#FFF9ED" stroke="#A8D5A2" strokeWidth="2" />
      <circle cx="172" cy="226" r="8" fill="#FFD166" />
      <circle cx="191" cy="222" r="7" fill="#55A66F" />
      <circle cx="206" cy="228" r="7.5" fill="#FFA94D" />
      <circle cx="188" cy="234" r="6" fill="#F7C8C8" />

      {/* Sparkles */}
      <path d="M54 148L58 158L68 162L58 166L54 176L50 166L40 162L50 158Z" fill="#FFD166" />
      <path d="M306 144L309 152L317 155L309 158L306 166L303 158L295 155L303 152Z" fill="#55A66F" />
    </svg>
  );
}

export function FoodIllustration({
  foodKey,
  className = "h-14 w-14",
}: {
  foodKey: string;
  className?: string;
}) {
  if (foodKey.startsWith("/api/illustrations/") || foodKey.startsWith("https://")) {
    return <Image src={foodKey} alt="" width={64} height={64} className={className} unoptimized />;
  }
  if (foodKey.startsWith("emoji:")) {
    return (
      <span aria-hidden="true" className={`${className} inline-flex items-center justify-center rounded-full bg-[#F4F6F3] leading-none`}>
        <span style={{ fontSize: "1.6em" }}>{foodKey.slice(6)}</span>
      </span>
    );
  }
  switch (foodKey) {
    case "nasi":
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M12 36C12 48 21 54 32 54C43 54 52 48 52 36H12Z" fill="#FFA94D" />
          <path d="M16 36C16 24 23 18 32 18C41 18 48 24 48 36H16Z" fill="#FFFDF7" stroke="#E2E8D8" strokeWidth="2" />
          <circle cx="26" cy="28" r="1.5" fill="#D5DEC8" />
          <circle cx="35" cy="25" r="1.5" fill="#D5DEC8" />
          <circle cx="38" cy="31" r="1.5" fill="#D5DEC8" />
        </svg>
      );
    case "kentang":
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <ellipse cx="32" cy="34" rx="20" ry="15" transform="rotate(-12 32 34)" fill="#E9B872" />
          <circle cx="24" cy="30" r="2" fill="#B9843D" />
          <circle cx="37" cy="38" r="2" fill="#B9843D" />
          <circle cx="40" cy="28" r="1.5" fill="#B9843D" />
        </svg>
      );
    case "roti":
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M14 28C14 19 22 14 32 14C42 14 50 19 50 28C50 32 48 34 46 35V49C46 51 44 52 42 52H22C20 52 18 51 18 49V35C16 34 14 32 14 28Z" fill="#D99B52" />
          <rect x="21" y="21" width="22" height="26" rx="6" fill="#FFE6B3" />
        </svg>
      );
    case "telur":
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <ellipse cx="32" cy="34" rx="16" ry="20" fill="#FFF8E8" stroke="#E8DEC6" strokeWidth="2.5" />
          <circle cx="32" cy="37" r="9" fill="#FFD166" />
        </svg>
      );
    case "ikan":
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M12 32C18 20 34 18 46 28L55 21V43L46 36C34 46 18 44 12 32Z" fill="#6BB6B0" />
          <circle cx="22" cy="30" r="2.5" fill="#26352B" />
          <path d="M31 24C29 29 29 35 31 40" stroke="#FFF9ED" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case "ayam":
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M16 26C16 17 26 12 36 16C43 19 46 29 40 37L46 44L42 49L34 42C24 44 16 36 16 26Z" fill="#E3974F" />
          <circle cx="47" cy="48" r="4" fill="#FFF8E8" />
          <circle cx="43" cy="51" r="3.5" fill="#FFF8E8" />
        </svg>
      );
    case "tempe":
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <rect x="14" y="20" width="36" height="24" rx="6" fill="#F2D194" stroke="#D1A65E" strokeWidth="2.5" />
          <circle cx="23" cy="29" r="2.2" fill="#D1A65E" />
          <circle cx="32" cy="34" r="2.5" fill="#D1A65E" />
          <circle cx="40" cy="28" r="2" fill="#D1A65E" />
          <circle cx="26" cy="38" r="1.8" fill="#D1A65E" />
        </svg>
      );
    case "tahu":
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <rect x="16" y="18" width="32" height="28" rx="6" fill="#FFF9E6" stroke="#E5D59B" strokeWidth="2.5" />
          <path d="M16 28H48" stroke="#F0E3B4" strokeWidth="2" />
        </svg>
      );
    case "bayam":
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M32 52V28" stroke="#3F8A58" strokeWidth="3.5" strokeLinecap="round" />
          <ellipse cx="24" cy="28" rx="10" ry="13" transform="rotate(-22 24 28)" fill="#55A66F" />
          <ellipse cx="40" cy="28" rx="10" ry="13" transform="rotate(22 40 28)" fill="#6BBE84" />
          <ellipse cx="32" cy="20" rx="9" ry="11" fill="#55A66F" />
        </svg>
      );
    case "wortel":
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M32 18C28 12 24 12 23 15M32 18C32 10 35 10 36 14M32 18C37 13 40 14 40 17" stroke="#55A66F" strokeWidth="3" strokeLinecap="round" />
          <path d="M22 22C22 19 42 19 42 22L34 52C33 54 31 54 30 52L22 22Z" fill="#FFA94D" />
          <path d="M27 29H35M28 37H34" stroke="#E08222" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case "brokoli":
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M27 34H37L35 52H29L27 34Z" fill="#A8D5A2" />
          <circle cx="23" cy="26" r="9" fill="#469660" />
          <circle cx="41" cy="26" r="9" fill="#469660" />
          <circle cx="32" cy="20" r="10" fill="#55A66F" />
        </svg>
      );
    case "pisang":
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M16 44C26 50 44 42 48 18C44 16 41 18 40 22C36 34 27 39 18 39C15 39 14 42 16 44Z" fill="#FFD166" stroke="#E0AE38" strokeWidth="2" />
        </svg>
      );
    case "pepaya":
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <ellipse cx="32" cy="33" rx="15" ry="20" fill="#FF8E53" />
          <ellipse cx="32" cy="33" rx="8" ry="13" fill="#FFD166" />
          <circle cx="30" cy="30" r="1.8" fill="#26352B" />
          <circle cx="34" cy="34" r="1.8" fill="#26352B" />
          <circle cx="31" cy="38" r="1.8" fill="#26352B" />
        </svg>
      );
    case "jeruk":
    default:
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <circle cx="32" cy="34" r="18" fill="#FFA94D" />
          <path d="M32 16C34 11 40 10 43 13C39 16 35 17 32 16Z" fill="#55A66F" />
          <circle cx="25" cy="28" r="2" fill="#FFD166" />
        </svg>
      );
  }
}

export function BadgeIllustration({
  code,
  earned = true,
  className = "h-16 w-16",
}: {
  code: "food_explorer" | "healthy_plate" | "nutrition_hero";
  earned?: boolean;
  className?: string;
}) {
  const ring = earned ? "#FFD166" : "#DCE6D5";
  const inner =
    code === "food_explorer"
      ? "#55A66F"
      : code === "healthy_plate"
      ? "#FFA94D"
      : "#E67E7E";

  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      fill="none"
      style={{ opacity: earned ? 1 : 0.45 }}
    >
      <circle cx="32" cy="32" r="28" fill={ring} />
      <circle cx="32" cy="32" r="21" fill={inner} />
      {code === "food_explorer" ? (
        <path
          d="M32 18L36 27L46 28L38 35L40 45L32 40L24 45L26 35L18 28L28 27Z"
          fill="#FFF9ED"
        />
      ) : code === "healthy_plate" ? (
        <>
          <circle cx="32" cy="32" r="12" fill="#FFF9ED" />
          <circle cx="28" cy="30" r="3" fill="#55A66F" />
          <circle cx="36" cy="30" r="3" fill="#FFD166" />
          <circle cx="32" cy="36" r="3" fill="#FFA94D" />
        </>
      ) : (
        <path
          d="M32 18C26 18 22 22 22 28C22 36 32 44 32 44C32 44 42 36 42 28C42 22 38 18 32 18Z"
          fill="#FFF9ED"
        />
      )}
    </svg>
  );
}
