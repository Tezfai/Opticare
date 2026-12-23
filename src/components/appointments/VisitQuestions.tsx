"use client";

import { Download, ListChecks } from "lucide-react";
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
import { downloadFile } from "@/lib/download";

const questions = [
  "What will you check during today’s visit?",
  "Has my prescription changed since my last exam?",
  "Which lens options would suit my daily routine?",
  "What should I know before trying contact lenses?",
  "What do my results mean, and what happens next?",
  "When should I come back for another visit?",
];

export default function VisitQuestions({ landing = false }: { landing?: boolean }) {
  const [picked, setPicked] = useState<string[]>([]);
  const [notes, setNotes] = useState("");
  const list = [
    ...picked,
    ...notes
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean),
  ];

  function download() {
    const text = list.map((question, index) => `${index + 1}. ${question}`).join("\r\n\r\n");
    downloadFile(
      "visit-questions.txt",
      `Questions for my eye doctor\r\n\r\n${text}\r\n`,
      "text/plain;charset=utf-8",
    );
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          className={
            landing
              ? "home-button"
              : "inline-flex h-9 items-center gap-2 rounded-full border bg-white px-4 text-sm font-medium hover:bg-accent"
          }
        >
          <ListChecks className="text-primary" size={landing ? 20 : 16} />
          {landing ? "Make a question list" : "Visit questions"}
        </button>
      </DialogTrigger>
      <DialogContent className="max-h-[92dvh] grid-cols-1 overflow-y-auto rounded-3xl bg-white p-5 sm:max-w-[540px] sm:p-7">
        <DialogHeader className="pr-5 text-left">
          <DialogTitle className="text-2xl leading-tight tracking-tight">
            Questions for your eye doctor
          </DialogTitle>
          <DialogDescription>
            Pick questions to bring to your visit. Your list stays on this page until you leave or
            reload. Download a copy to keep it.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-2">
          {questions.map((question) => (
            <label
              key={question}
              className="flex cursor-pointer items-center gap-3 rounded-xl border p-3 text-sm has-checked:border-primary/40 has-checked:bg-accent"
            >
              <input
                type="checkbox"
                checked={picked.includes(question)}
                className="size-4 shrink-0 accent-primary"
                onChange={(event) =>
                  setPicked(
                    event.currentTarget.checked
                      ? [...picked, question]
                      : picked.filter((item) => item !== question),
                  )
                }
              />
              {question}
            </label>
          ))}
        </div>
        <label className="text-sm font-medium">
          Add your own
          <textarea
            autoComplete="off"
            spellCheck={false}
            className="mt-2 block w-full resize-y rounded-xl border p-3 font-normal focus-visible:outline-primary"
            placeholder="One question per line"
            rows={3}
            maxLength={1500}
            value={notes}
            onChange={(e) => setNotes(e.currentTarget.value)}
          />
        </label>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span aria-live="polite" className="text-sm text-muted-foreground">
            {list.length} {list.length === 1 ? "question" : "questions"}
          </span>
          <Button onClick={download} disabled={!list.length} className="h-11 rounded-full">
            <Download /> Download list
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
