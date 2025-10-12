import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import Selection from "./selections";
import { Loader2Icon } from "lucide-react";

import {
  AUDIENCE_TYPES,
  CONTENT_TYPES,
  DIFFICULTY_LEVELS,
  FORMALITY_LEVELS,
  GEMINI_MODEL,
  LANGUAGE_STRUCTURES,
  LANGUAGE_STYLES,
  LANGUAGE_TONES,
  SPEECH_FUNCTIONS,
  TEXT_GENERATION_PROMPT,
  TEXT_LENGTHS,
  TOPICS,
} from "@/values";
import Tag from "./ui/tag";
import type { GoogleGenAI } from "@google/genai";

type Props = {
  onGenerated: (value: string) => void;
  aiInstance: GoogleGenAI | null;
};

export default function GenerateMenu({ onGenerated, aiInstance }: Props) {
  const [parameters, setParameters] = useState<string[]>([]);
  const [userPrompt, setUserPrompt] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [open, setOpen] = useState(false);

  const format_prompt = () => {
    let prompt = userPrompt + "\n\n";

    if (parameters.length > 0) {
      prompt += "Parameters:\n";
      parameters.forEach((param) => {
        prompt += `- ${param}\n`;
      });
    }

    return prompt;
  };

  const handleGenerate = async () => {
    if (!userPrompt.trim() && !parameters.length) {
      return;
    }

    setIsLoading(true);
    if (!aiInstance) {
      console.error("AI instance is not initialized.");
      setIsLoading(false);
      return;
    }
    try {
      const response = await aiInstance.models.generateContent({
        model: GEMINI_MODEL,
        contents: format_prompt(),
        config: {
          systemInstruction: TEXT_GENERATION_PROMPT,
        },
      });

      onGenerated(response.text as string);
      setOpen(false);
    } catch (error) {
      console.error("Error generating text:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog modal={true} open={open} onOpenChange={setOpen}>
      <form>
        <DialogTrigger asChild>
          <Button variant="secondary">Generate</Button>
        </DialogTrigger>
        <DialogContent className="lg:max-w-7xl translate-y-[-50%] ">
          <DialogHeader>
            <DialogTitle>Text Generation Settings</DialogTitle>
            <DialogDescription>
              Configure the attributes for your AI-generated text
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-6 grid-cols-2">
            <div className="grid gap-3">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Label htmlFor="prompt" className="text-sm font-medium">
                    Content Prompt
                  </Label>
                </div>
                <Textarea
                  id="prompt"
                  placeholder="Describe what you want to generate..."
                  className="min-h-[100px] resize-none"
                  value={userPrompt}
                  onChange={(e) => setUserPrompt(e.target.value)}
                />
              </div>

              <Selection
                items={TEXT_LENGTHS}
                title="Text Length"
                placeholder="Choose text length"
                onSelection={(value) =>
                  setParameters((prev) => [...prev, `Text length: ${value}`])
                }
              />

              <Selection
                items={DIFFICULTY_LEVELS}
                title="Difficulty Level"
                placeholder="Choose difficulty level"
                onSelection={(value) =>
                  setParameters((prev) => [
                    ...prev,
                    `English level (CEFR): ${value}`,
                  ])
                }
              />

              <Selection
                items={FORMALITY_LEVELS}
                title="Formality Level"
                placeholder="Choose formality level"
                onSelection={(value) =>
                  setParameters((prev) => [...prev, `Formality: ${value}`])
                }
              />

              <Selection
                items={LANGUAGE_STYLES}
                title="Language Style"
                placeholder="Choose language styles"
                onSelection={(value) =>
                  setParameters((prev) => [...prev, `Style: ${value}`])
                }
              />

              <Selection
                items={LANGUAGE_TONES}
                title="Language Tone"
                placeholder="Choose language tones"
                onSelection={(value) =>
                  setParameters((prev) => [...prev, `Tone: ${value}`])
                }
              />

              <Selection
                items={LANGUAGE_STRUCTURES}
                title="Language Structure"
                placeholder="Choose language structure"
                onSelection={(value) =>
                  setParameters((prev) => [...prev, `Structure: ${value}`])
                }
              />

              <Selection
                items={AUDIENCE_TYPES}
                title="Audience Type"
                placeholder="Choose audience type"
                onSelection={(value) =>
                  setParameters((prev) => [...prev, `Audience: ${value}`])
                }
              />

              <Selection
                items={CONTENT_TYPES}
                title="Content Type"
                placeholder="Choose content type"
                onSelection={(value) =>
                  setParameters((prev) => [...prev, `Content type: ${value}`])
                }
              />

              <Selection
                items={SPEECH_FUNCTIONS}
                title="Speech Function"
                placeholder="Choose speech function"
                onSelection={(value) =>
                  setParameters((prev) => [
                    ...prev,
                    `Speech function: ${value}`,
                  ])
                }
              />

              <Selection
                items={TOPICS}
                title="Topics"
                placeholder="Choose topics"
                onSelection={(value) =>
                  setParameters((prev) => [...prev, `Topic: ${value}`])
                }
              />
            </div>

            <div>
              <h1 className="text-lg">Parameters</h1>
              <div>
                {parameters.length === 0 && (
                  <p className="text-sm text-muted-foreground">
                    No parameters selected
                  </p>
                )}
                {parameters.length > 0 && (
                  <>
                    <p className="text-sm text-muted-foreground">
                      Selected parameters:
                    </p>
                    <span className="flex flex-wrap gap-2 mt-2">
                      {parameters.map((param) => (
                        <Tag
                          key={param}
                          value={param}
                          onRemove={(val) => {
                            setParameters((prev) =>
                              prev.filter((p) => p !== val)
                            );
                          }}
                        />
                      ))}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button onClick={handleGenerate} type="submit" disabled={isLoading}>
              Generate
              {isLoading && <Loader2Icon className="animate-spin" />}
            </Button>
          </DialogFooter>
        </DialogContent>
      </form>
    </Dialog>
  );
}
