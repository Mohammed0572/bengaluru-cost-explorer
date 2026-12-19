import { useEffect, useRef, useState } from "react";
import { Mic, MicOff } from "lucide-react";
import { useLanguage } from "@/lib/i18n-context";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface SpeechRecognitionResultLike {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionResultLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

export function VoiceSearchButton({
  onTranscript,
  className,
}: {
  onTranscript: (text: string) => void;
  className?: string;
}) {
  const { lang, t } = useLanguage();
  const { toast } = useToast();
  const [supported] = useState(() => Boolean(getSpeechRecognitionCtor()));
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
      recognitionRef.current = null;
    };
  }, []);

  if (!supported) return null;

  const toggle = () => {
    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      return;
    }

    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) return;

    const recognition = new Ctor();
    recognition.lang = lang === "kn" ? "kn-IN" : "en-IN";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      const raw = event.results?.[0]?.[0]?.transcript ?? "";
      const cleaned = raw.trim().replace(/\.+$/, "");
      if (cleaned) onTranscript(cleaned);
    };

    recognition.onerror = (event) => {
      if (event.error !== "aborted") {
        toast({
          title: lang === "kn" ? "ಧ್ವನಿ ಹುಡುಕಾಟ ವಿಫಲವಾಗಿದೆ" : "Voice search unavailable",
          description:
            event.error === "not-allowed"
              ? lang === "kn"
                ? "ಮೈಕ್ರೊಫೋನ್ ಅನುಮತಿಯನ್ನು ನೀಡಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ."
                : "Please allow microphone access and try again."
              : lang === "kn"
                ? "ಯಾವುದೇ ಮಾತು ಪತ್ತೆಯಾಗಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ."
                : "Could not catch that. Please try again.",
          variant: "destructive",
        });
      }
      setListening(false);
    };

    recognition.onend = () => {
      setListening(false);
      recognitionRef.current = null;
    };

    recognitionRef.current = recognition;
    setListening(true);
    try {
      recognition.start();
    } catch {
      setListening(false);
      recognitionRef.current = null;
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={listening ? t("voiceStop") : t("voiceStart")}
      aria-pressed={listening}
      title={listening ? t("voiceListening") : t("voiceStart")}
      className={cn(
        "flex size-8 items-center justify-center rounded-md transition-colors",
        listening
          ? "bg-primary/20 text-primary ring-1 ring-primary/50"
          : "text-muted-foreground hover:bg-muted hover:text-foreground",
        className,
      )}
    >
      {listening ? <MicOff className="size-4 animate-pulse" /> : <Mic className="size-4" />}
    </button>
  );
}
