
"use client";

import { useState, useRef, useEffect, FormEvent } from "react";
import { getAiResponse, getAudioResponse } from "@/app/actions";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import type { ConversationMessage } from "@/ai/flows/shared-types";
import { Bot, User, SendHorizonal, Mic, Speaker, Loader } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MessageSquare } from "lucide-react";
import { AppHeader } from "@/components/shared/app-header";


// CHAT-VIEW COMPONENT
type ChatViewProps = {
  language: string;
};

function ChatView({ language }: ChatViewProps) {
  const [messages, setMessages] = useState<ConversationMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSendMessage = async (userInput: string) => {
    if (!userInput.trim()) return;

    const newMessages: ConversationMessage[] = [
      ...messages,
      { role: "user", content: userInput },
    ];
    setMessages(newMessages);
    setIsLoading(true);

    const history: ConversationMessage[] = newMessages.slice(0, -1).map((m) => ({
      role: m.role as 'user' | 'bot',
      content: m.content,
    }));

    const result = await getAiResponse({
      message: userInput,
      history,
      language,
    });

    if (result.success && result.response) {
      setMessages((prev) => [...prev, { role: "bot", content: result.response! }]);
    } else {
      toast({
        variant: "destructive",
        title: "Uh oh! Something went wrong.",
        description:
          result.error || "There was a problem with your request.",
      });
      // Revert optimistic update
      setMessages((prev) => prev.slice(0, -1));
    }
    setIsLoading(false);
  };

  return (
    <div className="h-full flex flex-col">
      <ScrollArea className="flex-1">
        <div className="p-4 sm:p-6 space-y-6">
          {messages.length === 0 && !isLoading && <WelcomeMessage />}
          {messages.map((message, index) => (
            <ChatMessage key={index} {...message} />
          ))}
          {isLoading && <BotMessageLoading />}
        </div>
        <div ref={messagesEndRef} />
      </ScrollArea>
      <div className="p-4 border-t bg-card/80 backdrop-blur-sm">
          <ChatInputForm
            onSendMessage={handleSendMessage}
            isLoading={isLoading}
          />
      </div>
    </div>
  );
}


// CHAT-INPUT-FORM COMPONENT
type ChatInputFormProps = {
  onSendMessage: (message: string) => Promise<void> | void;
  isLoading: boolean;
};

function ChatInputForm({ onSendMessage, isLoading }: ChatInputFormProps) {
  const [input, setInput] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [isMounted, setIsMounted] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);
  const { toast } = useToast();

  useEffect(() => {
    setIsMounted(true);
    // @ts-ignore
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false; // Stop listening after a pause
      recognitionRef.current.interimResults = false; // Only get final results
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event: any) => {
        const text = event.results[0][0].transcript;
        setInput(text); // Set the final transcript to the input
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error("Speech recognition error", event.error);
        toast({
          variant: "destructive",
          title: "Speech Recognition Error",
          description: `An error occurred: ${event.error}`,
        });
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }
  }, [toast]);


  const handleMicClick = () => {
    if (!recognitionRef.current) {
      toast({
        title: "Browser Not Supported",
        description: "Speech recognition is not supported in this browser.",
      });
      return;
    }
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      setInput(''); // Clear input before starting
      recognitionRef.current?.start();
    }
    setIsListening(!isListening);
  };


  const handleSubmit = async (event?: FormEvent<HTMLFormElement>) => {
    event?.preventDefault();
    if (isListening) {
        recognitionRef.current?.stop();
        setIsListening(false);
    }
    const messageToSend = input.trim();
    if (isLoading || !messageToSend) return;

    setInput('');
    await onSendMessage(messageToSend);
    inputRef.current?.focus();
  };

  if (!isMounted) {
    return (
      <div className="flex items-center gap-3">
        <Skeleton className="h-10 flex-1" />
        <Skeleton className="h-10 w-10 rounded-md" />
        <Skeleton className="h-10 w-10 rounded-md" />
      </div>
    );
  }

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      className="flex items-center gap-3"
    >
      <Input
        ref={inputRef}
        name="message"
        placeholder={isListening ? "Listening..." : "Ask me anything about the notice board..."}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        disabled={isLoading}
        className="flex-1"
        autoComplete="off"
      />
      <Button type="button" size="icon" disabled={isLoading} onClick={handleMicClick} aria-label="Use microphone">
        <Mic className={cn("w-5 h-5", isListening && "text-red-500 animate-pulse")} />
      </Button>
      <Button type="submit" size="icon" disabled={isLoading || !input.trim()} aria-label="Send message">
        <SendHorizonal size={20} />
      </Button>
    </form>
  );
}

// CHAT-MESSAGE COMPONENT
type ChatMessageProps = {
  role: "user" | "bot";
  content: string;
};

function ChatMessage({ role, content }: ChatMessageProps) {
  const isUser = role === "user";
  const { toast } = useToast();
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const handlePlayAudio = async () => {
    if (isPlaying) {
      audioRef.current?.pause();
      audioRef.current!.currentTime = 0;
      setIsPlaying(false);
      return;
    }

    setIsPlaying(true);
    const result = await getAudioResponse({ text: content });

    if (result.success && result.audio) {
      if (audioRef.current) {
        audioRef.current.src = result.audio;
        audioRef.current.play();
      }
    } else {
      toast({
        variant: "destructive",
        title: "Uh oh! Something went wrong.",
        description: result.error || "There was a problem generating the audio.",
      });
      setIsPlaying(false);
    }
  };

  return (
    <div
      className={cn("flex items-start gap-3", isUser && "justify-end")}
    >
      {!isUser && (
        <Avatar className="w-8 h-8 border">
          <AvatarFallback className="bg-primary/10">
            <Bot className="w-5 h-5 text-primary" />
          </AvatarFallback>
        </Avatar>
      )}
      <div
        className={cn(
          "p-3 rounded-xl max-w-sm md:max-w-md lg:max-w-2xl shadow-sm flex items-center gap-2",
          isUser
            ? "bg-primary text-primary-foreground"
            : "bg-card border"
        )}
      >
        <p className="text-sm leading-relaxed whitespace-pre-wrap">{content}</p>
        {!isUser && (
          <>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={handlePlayAudio}
              disabled={isPlaying}
            >
              {isPlaying ? <Loader className="w-4 h-4 animate-spin" /> : <Speaker className="w-4 h-4" />}
            </Button>
            <audio ref={audioRef} onEnded={() => setIsPlaying(false)} className="hidden" />
          </>
        )}
      </div>
      {isUser && (
        <Avatar className="w-8 h-8 border">
          <AvatarFallback className="bg-accent/10">
            <User className="w-5 h-5 text-accent" />
          </AvatarFallback>
        </Avatar>
      )}
    </div>
  );
}


// BOT-MESSAGE-LOADING COMPONENT
function BotMessageLoading() {
  return (
    <div className="flex items-start gap-3 justify-start">
      <Avatar className="w-8 h-8 border">
        <AvatarFallback className="bg-primary/10">
          <Bot className="w-5 h-5 text-primary" />
        </AvatarFallback>
      </Avatar>
      <div className="p-3 rounded-lg bg-card border shadow-sm">
        <div className="flex items-center justify-center space-x-1">
          <span className="h-2 w-2 bg-muted-foreground rounded-full animate-pulse [animation-delay:-0.3s]"></span>
          <span className="h-2 w-2 bg-muted-foreground rounded-full animate-pulse [animation-delay:-0.15s]"></span>
          <span className="h-2 w-2 bg-muted-foreground rounded-full animate-pulse"></span>
        </div>
      </div>
    </div>
  );
}


// WELCOME-MESSAGE COMPONENT
function WelcomeMessage() {
  const welcomeTitle = "Welcome to the Notice Board Assistant!";
  const welcomeBody = "Ask me anything about current notices, circulars, or scholarships. For example: 'When is the annual sports day?'";

  return (
    <div className="flex h-full items-center justify-center p-4">
      <Card className="w-full max-w-md text-center shadow-lg">
        <CardHeader>
          <div className="flex justify-center mb-4">
            <div className="p-4 rounded-full bg-primary/10">
              <MessageSquare className="w-10 h-10 text-primary" />
            </div>
          </div>
          <CardTitle className="text-2xl font-headline">
            {welcomeTitle}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            {welcomeBody}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

// MAIN CHAT PAGE
export default function ChatPage() {
  const [language, setLanguage] = useState("en");

  return (
    <div className="flex flex-col h-screen bg-transparent">
      <main className="flex-1 overflow-hidden">
        <div className="h-full flex flex-col">
          <AppHeader 
             language={language}
             setLanguage={setLanguage}
             showLanguageSelector={true}
          />
          <div className="flex-1 overflow-hidden">
            <ChatView language={language} />
          </div>
        </div>
      </main>
    </div>
  );
}
