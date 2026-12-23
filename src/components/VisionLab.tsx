"use client";

import { ChevronLeft, ChevronRight, Maximize2, RotateCcw, ScanEye } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const effects = [
  {
    name: "Blur",
    label: "Blurred",
    filter: (amount: number) => `blur(${amount / 13}px)`,
    hint: "Compare the edges of the windows and boats as the details soften.",
  },
  {
    name: "Contrast",
    label: "Low contrast",
    filter: (amount: number) => `contrast(${100 - amount * 0.9}%)`,
    hint: "Watch how the mountains blend into the sky as the light and dark tones move closer together.",
  },
  {
    name: "Color",
    label: "Muted",
    filter: (amount: number) => `grayscale(${amount}%)`,
    hint: "Look at the flowers and rooftops as the color fades to gray.",
  },
];

const defaults = { position: 43, strength: 75, effect: 0 };

export default function VisionLab({ launcher = false }: { launcher?: boolean }) {
  const [settings, setSettings] = useState(defaults);
  const { position, strength, effect } = settings;
  const current = effects[effect];

  function scene(expanded = false) {
    const size = expanded
      ? "(max-width: 950px) 94vw, 880px"
      : "(max-width: 767px) 90vw, (max-width: 1320px) 48vw, 630px";
    return (
      <div
        className={`relative isolate overflow-hidden bg-[#bcdaf8] select-none ${expanded ? "w-full min-w-0 aspect-[4/3] max-h-[53dvh] rounded-2xl" : "aspect-[1.44]"}`}
      >
        <Image
          src="/vision-coast.png"
          alt="Colorful hillside houses and sailboats on the Amalfi Coast"
          fill
          priority={!expanded}
          sizes={size}
          className="object-cover"
        />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}>
          <Image
            src="/vision-coast.png"
            alt=""
            fill
            sizes={size}
            className="object-cover"
            style={{ filter: current.filter(strength) }}
          />
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-x-4 top-4 flex justify-between text-xs font-medium text-white sm:inset-x-5 sm:top-5 sm:text-[13px]"
        >
          <span
            className={`rounded-full border border-white/25 bg-slate-950/40 px-3 py-1.5 backdrop-blur ${position < 31 ? "invisible" : ""}`}
          >
            {current.label}
          </span>
          <span
            className={`rounded-full border border-white/25 bg-slate-950/40 px-3 py-1.5 backdrop-blur ${position > 72 ? "invisible" : ""}`}
          >
            Original
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={position}
          onChange={(e) => setSettings({ ...settings, position: e.currentTarget.valueAsNumber })}
          aria-label={`Compare ${current.name.toLowerCase()} with the original photo`}
          aria-valuetext={`${position}% filtered, ${100 - position}% original`}
          className="peer absolute inset-0 z-10 m-0 h-full w-full cursor-ew-resize touch-pan-y opacity-0 [&::-webkit-slider-thumb]:w-px [&::-webkit-slider-thumb]:appearance-none [&::-moz-range-thumb]:w-px"
        />
        <div
          aria-hidden="true"
          className="absolute inset-y-0 w-[3px] -translate-x-1/2 bg-white shadow-[0_0_8px_#18173450]"
          style={{ left: `${position}%` }}
        />
        <div
          aria-hidden="true"
          className="absolute top-1/2 flex size-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-primary shadow-lg peer-focus-visible:ring-4 peer-focus-visible:ring-primary md:size-12"
          style={{ left: `clamp(24px, ${position}%, 100% - 24px)` }}
        >
          <ChevronLeft size={19} strokeWidth={2.6} />
          <ChevronRight size={19} strokeWidth={2.6} />
        </div>
      </div>
    );
  }

  function modes() {
    return (
      <div className="inline-flex rounded-full bg-[#f3f2f8] p-1">
        {effects.map((item, index) => (
          <button
            type="button"
            key={item.name}
            aria-pressed={effect === index}
            onClick={() => setSettings({ ...settings, effect: index })}
            className="rounded-full px-2.5 py-2 text-xs font-semibold text-muted-foreground hover:text-primary aria-pressed:bg-white aria-pressed:text-primary aria-pressed:shadow-[0_1px_5px_#3b217b20] lg:px-4 lg:text-sm"
          >
            {item.name}
          </button>
        ))}
      </div>
    );
  }

  return (
    <Dialog>
      {launcher ? (
        <DialogTrigger asChild>
          <Button variant="outline" className="rounded-full bg-white">
            <ScanEye className="text-primary" /> Vision Lab
          </Button>
        </DialogTrigger>
      ) : (
        <section
          id="vision-lab"
          aria-label="Vision Lab"
          className="w-full min-w-0 max-w-[640px] overflow-hidden rounded-[24px] border border-white bg-white shadow-[0_22px_60px_-18px_#43319740,0_3px_12px_#3e21730f] lg:rounded-[32px]"
        >
          {scene()}
          <div className="flex items-center justify-between gap-1 px-3 py-3 lg:px-6 lg:py-4">
            <h2 className="flex items-center gap-2 text-sm font-semibold tracking-tight lg:text-lg">
              <ScanEye className="size-5 text-primary lg:size-6" />
              <span className="max-[405px]:sr-only md:max-[910px]:sr-only">Vision Lab</span>
            </h2>
            {modes()}
            <DialogTrigger asChild>
              <button
                type="button"
                aria-label="Expand Vision Lab"
                title="Expand Vision Lab"
                className="grid size-9 shrink-0 place-items-center rounded-full border text-[#474358] hover:bg-accent hover:text-primary lg:size-10"
              >
                <Maximize2 size={17} />
              </button>
            </DialogTrigger>
          </div>
        </section>
      )}
      <DialogContent className="grid-cols-1 max-h-[94dvh] overflow-y-auto rounded-3xl bg-white p-4 sm:max-w-[900px] sm:p-6">
        <DialogHeader className="pr-6 text-left">
          <DialogTitle className="flex items-center gap-2 text-2xl tracking-tight">
            <ScanEye className="text-primary" /> Vision Lab
          </DialogTitle>
          <DialogDescription>
            Drag the divider or use the arrow keys to compare the two sides. This photo demo can’t
            test your eyesight.
          </DialogDescription>
        </DialogHeader>
        {scene(true)}
        <div className="flex flex-wrap items-center justify-between gap-3">
          {modes()}
          <Button variant="ghost" className="px-2" onClick={() => setSettings(defaults)}>
            <RotateCcw />
            Reset
          </Button>
        </div>
        <label className="flex items-center gap-3 text-sm font-medium">
          Intensity
          <input
            aria-label="Effect intensity"
            type="range"
            min={0}
            max={100}
            value={strength}
            onChange={(e) => setSettings({ ...settings, strength: e.currentTarget.valueAsNumber })}
            className="min-w-0 flex-1 cursor-pointer accent-primary"
          />
          <span className="w-12 text-right tabular-nums">{strength}%</span>
        </label>
        <p aria-live="polite" className="text-sm text-muted-foreground">
          {current.hint}
        </p>
      </DialogContent>
    </Dialog>
  );
}
