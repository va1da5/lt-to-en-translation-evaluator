"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Languages, Sparkles, CheckCircle, Mic, Square } from "lucide-react";

import ReactMarkdown from "react-markdown";
import { GEMINI_MODEL, TEXT_EVALUATION_PROMPT } from "./values";
import remarkGfm from "remark-gfm";
import GenerateMenu from "./components/generate";
import ApiKey from "./components/apikey";
import { getAiInstance } from "./ai";
import type { GoogleGenAI } from "@google/genai";
import { cn } from "./lib/utils";
import type {
  SpeechRecognition,
  SpeechRecognitionEvent,
  SpeechRecognitionConstructor,
} from "./types/speech";

export default function App() {
  const [originalText, setOriginalText] = useState("");
  const [translatedText, setTranslatedText] = useState("");
  const [evaluation, setEvaluation] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const [showKeyDialog, setShowKeyDialog] = useState(true);
  const [apikey, setApiKey] = useState("");
  const [ai, setAI] = useState<GoogleGenAI | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const SpeechRecognitionConstructor = useRef<
    SpeechRecognitionConstructor | null | undefined
  >(null);

  useEffect(() => {
    const storedKey = localStorage.getItem("gemini_api_key");
    if (storedKey) {
      setApiKey(storedKey);
      setAI(getAiInstance(storedKey));
      setShowKeyDialog(false);
    } else {
      setShowKeyDialog(true);
    }
  }, []);

  const handleUpdateApiKey = (key: string) => {
    setApiKey(key);
    const aiInstance = getAiInstance(key);
    setAI(aiInstance);
    localStorage.setItem("gemini_api_key", key);
    setShowKeyDialog(false);
  };

  const handleVoiceInput = () => {
    console.log("Voice input triggered");

    if (!SpeechRecognitionConstructor.current) {
      SpeechRecognitionConstructor.current =
        window.SpeechRecognition || window.webkitSpeechRecognition;
    }

    if (!SpeechRecognitionConstructor.current) {
      alert("Speech Recognition is not supported in your browser.");
      return;
    }

    if (!recognitionRef.current) {
      recognitionRef.current = new SpeechRecognitionConstructor.current();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = "en-US";

      recognitionRef.current.onstart = () => {
        setIsRecording(true);
      };

      recognitionRef.current.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current.onresult = (event: SpeechRecognitionEvent) => {
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;

          console.log(event.results);

          if (event.results[i].isFinal) {
            setTranslatedText((prev) => prev + (prev ? " " : "") + transcript);
          }
        }
      };

      recognitionRef.current.onerror = () => {
        setIsRecording(false);
      };
    }

    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      recognitionRef.current.start();
    }
  };

  const handleEvaluate = async () => {
    if (!originalText.trim() || !translatedText.trim()) {
      return;
    }

    setIsLoading(true);

    if (!ai) {
      console.error("AI instance is not initialized.");
      setIsLoading(false);
      return;
    }

    try {
      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: `Original text:\n${originalText}\n\n-----\nTranslated text:\n${translatedText}`,
        config: {
          systemInstruction: TEXT_EVALUATION_PROMPT,
        },
      });

      setEvaluation(response.text as string);
    } catch (error) {
      console.error("Error evaluating translation:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-8xl relative">
      <ApiKey
        open={showKeyDialog}
        onUpdate={handleUpdateApiKey}
        onClose={() => setShowKeyDialog(false)}
      />

      <div className="absolute flex w-full justify-end p-4 top-4 right-0">
        <Button
          size="sm"
          variant="outline"
          onClick={() => setShowKeyDialog(true)}
        >
          <div
            className={cn(
              "w-2 h-2 rounded-full",
              apikey.length > 3 ? "bg-green-500" : "bg-red-500",
            )}
          />
          API Key
        </Button>
      </div>
      <div className="text-center mb-12">
        <div className="flex items-center justify-center gap-3 mb-4">
          <div className="p-3 rounded-full bg-primary/10">
            <Languages className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-4xl font-bold text-balance">RefineRight</h1>
        </div>
        <p className="text-xl text-muted-foreground text-balance max-w-2xl mx-auto">
          Get AI-powered assessment of your translations with detailed feedback
          and improvement suggestions
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Input Section */}
        <div className="space-y-6">
          <Card>
            <div>
              <CardHeader className="grid grid-cols-2">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-blue-500" />
                    Original Text
                  </CardTitle>
                  <CardDescription className="mt-1.5">
                    Paste the original text in its source language
                  </CardDescription>
                </div>

                <div className="flex justify-end">
                  <GenerateMenu
                    aiInstance={ai}
                    onGenerated={(text) => {
                      setOriginalText(text);
                      setTranslatedText("");
                      setEvaluation("");
                    }}
                  />
                </div>
              </CardHeader>
            </div>

            <CardContent>
              <Textarea
                spellCheck={false}
                placeholder="Enter the original text here..."
                value={originalText}
                onChange={(e) => setOriginalText(e.target.value)}
                className="min-h-[200px] resize-none"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500" />
                Your Translation
              </CardTitle>
              <CardDescription>
                Paste your translation in the target language
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="relative">
                  <Textarea
                    spellCheck={false}
                    placeholder="Enter your translation here..."
                    value={translatedText}
                    onChange={(e) => setTranslatedText(e.target.value)}
                    className="min-h-[200px] resize-none pr-12"
                  />
                  <Button
                    size="sm"
                    variant={isRecording ? "destructive" : "outline"}
                    onClick={handleVoiceInput}
                    className="absolute bottom-3 right-3"
                    title={isRecording ? "Stop recording" : "Start voice input"}
                  >
                    {isRecording ? (
                      <Square className="h-4 w-4" />
                    ) : (
                      <Mic className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Button
            onClick={handleEvaluate}
            disabled={
              !originalText.trim() || !translatedText.trim() || isLoading
            }
            className="w-full h-12 text-lg"
          >
            {isLoading ? (
              <>
                <Sparkles className="mr-2 h-5 w-5 animate-spin" />
                Evaluating Translation...
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-5 w-5" />
                Evaluate Translation
              </>
            )}
          </Button>
        </div>

        {/* Results Section */}
        <div className="space-y-6">
          {evaluation.length > 0 ? (
            <>
              {/* Score Overview */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                    Evaluation Results
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="prose prose-md max-w-none dark:prose-invert">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {evaluation}
                    </ReactMarkdown>
                  </div>
                </CardContent>
              </Card>
            </>
          ) : (
            <Card className="h-full flex items-center justify-center">
              <CardContent className="text-center py-12">
                <Languages className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">
                  Ready to Evaluate
                </h3>
                <p className="text-muted-foreground text-balance">
                  Enter your original text and translation, then click evaluate
                  to get detailed AI-powered feedback
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <div className="flex justify-center mt-20">
        <a
          href="https://github.com/va1da5/refine-right"
          target="_blank"
          rel="noreferrer"
          className="text-sm text-center text-muted-foreground mt-16 w-full block font-bold"
        >
          Github
        </a>
      </div>
    </div>
  );
}
