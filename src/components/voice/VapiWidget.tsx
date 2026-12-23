"use client";

import type Vapi from "@vapi-ai/web";
import { Mic, MicOff, PhoneOff } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Button } from "../ui/button";

type CallState = "Ready" | "Connecting" | "Listening" | "Speaking" | "Call ended" | "Disconnected";
type Message = { id: number; role: string; content: string };

const key = process.env.NEXT_PUBLIC_VAPI_API_KEY;
const assistant = process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID;

export default function VapiWidget() {
  const [status, setStatus] = useState<CallState>("Ready");
  const [muted, setMuted] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const call = useRef<Vapi | null>(null);
  const transcript = useRef<HTMLDivElement>(null);
  const active = status === "Listening" || status === "Speaking";
  const connecting = status === "Connecting";

  useEffect(() => {
    const container = transcript.current;
    if (container && messages.length) container.scrollTop = container.scrollHeight;
  }, [messages]);

  useEffect(
    () => () => {
      const client = call.current;
      call.current = null;
      client?.stop();
    },
    [],
  );

  function finish(next: CallState) {
    const client = call.current;
    call.current = null;
    setStatus(next);
    setMuted(false);
    client?.stop();
  }

  async function start() {
    if (!key || !assistant || call.current || connecting) return;
    setStatus("Connecting");
    setMessages([]);
    try {
      const { default: Client } = await import("@vapi-ai/web");
      if (!transcript.current) return;
      const client = new Client(key);
      call.current = client;
      let messageId = 0;
      const current = () => call.current === client;
      client
        .on("call-start", () => {
          if (current()) setStatus("Listening");
          else client.stop();
        })
        .on("call-end", () => {
          if (current()) finish("Call ended");
        })
        .on("speech-start", () => {
          if (current()) setStatus("Speaking");
        })
        .on("speech-end", () => {
          if (current()) setStatus("Listening");
        })
        .on("message", (message) => {
          if (current() && message.type === "transcript" && message.transcriptType === "final") {
            const item = { id: ++messageId, role: message.role, content: message.transcript };
            setMessages((previous) => [...previous, item]);
          }
        })
        .on("error", (error) => {
          // Vapi also reports optional audio processing failures on healthy calls.
          if (
            [
              "audio-processing-setup-error",
              "video-recording-setup-error",
              "audio-observer-setup-error",
            ].includes(error?.type)
          )
            return;
          if (current()) finish("Disconnected");
        });

      try {
        const result = await client.start(assistant);
        if (!current()) client.stop();
        else if (!result) finish("Disconnected");
      } catch {
        if (current()) finish("Disconnected");
      }
    } catch {
      finish("Disconnected");
    }
  }

  function toggleMute() {
    if (!call.current) return;
    call.current.setMuted(!muted);
    setMuted(!muted);
  }

  return (
    <div className="grid overflow-hidden rounded-3xl border bg-white shadow-sm md:grid-cols-2">
      <div className="flex flex-col items-center bg-[#efeaff] p-7 text-center sm:p-10">
        <Image
          src="/hero.png"
          width={160}
          height={240}
          alt=""
          className="h-48 w-auto object-contain"
        />
        <p aria-live="polite" className="my-4 text-lg font-semibold">
          {muted && status === "Listening" ? "Microphone muted" : status}
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          {active ? (
            <>
              <Button variant="outline" className="h-12" onClick={toggleMute}>
                {muted ? <MicOff /> : <Mic />}
                {muted ? "Unmute" : "Mute"}
              </Button>
              <Button variant="destructive" className="h-12" onClick={() => finish("Call ended")}>
                <PhoneOff />
                End call
              </Button>
            </>
          ) : (
            <Button
              onClick={start}
              className="h-12 px-6"
              disabled={connecting || !key || !assistant}
            >
              <Mic />
              {connecting ? "Connecting…" : status === "Ready" ? "Start call" : "Call again"}
            </Button>
          )}
        </div>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          {!key || !assistant
            ? "Voice calling is currently unavailable."
            : status === "Disconnected"
              ? "Check your microphone permissions and network, then try again."
              : "Calls use your microphone and are processed by Vapi. Avoid sharing sensitive information."}
        </p>
      </div>
      <div className="p-7 sm:p-10">
        <h2 className="mb-5 text-xl font-semibold">Live transcript</h2>
        <div
          ref={transcript}
          aria-live="polite"
          className="max-h-80 space-y-4 overflow-y-auto pr-2"
        >
          {messages.length === 0 ? (
            <div className="space-y-3 text-muted-foreground">
              <p>Your conversation will appear here. Try asking</p>
              <p className="rounded-2xl bg-muted p-4">
                “What questions should I bring to my first eye exam?”
              </p>
              <p className="rounded-2xl bg-muted p-4">
                “What should I ask about switching from glasses to contacts?”
              </p>
            </div>
          ) : (
            messages.map(({ id, role, content }) => (
              <div key={id}>
                <p className="mb-1 text-sm font-semibold text-primary">
                  {role === "assistant" ? "Opti" : "You"}
                </p>
                <p className="text-sm leading-relaxed">{content}</p>
              </div>
            ))
          )}
        </div>
        {messages.length > 0 && !active && !connecting && (
          <Button variant="link" className="mt-4" onClick={() => setMessages([])}>
            Clear transcript
          </Button>
        )}
      </div>
    </div>
  );
}
