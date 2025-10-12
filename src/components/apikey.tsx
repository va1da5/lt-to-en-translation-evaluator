import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Label } from "./ui/label";
import { Button } from "./ui/button";
import { Input } from "./ui/input";

type Props = {
  open: boolean;
  onUpdate: (key: string) => void;
  onClose: () => void;
};

export default function ApiKey({ open, onUpdate, onClose }: Props) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);
    const apiKey = formData.get("apikey") as string;
    onUpdate(apiKey);
  };

  const handleUpdate = () => {
    const input = document.getElementById("apikey") as HTMLInputElement;
    if (input) {
      const apiKey = input.value;
      onUpdate(apiKey);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Gemini API Key</DialogTitle>
          <DialogDescription>
            Make changes to your Gemini API key here. Click update when
            you&apos;re done. The key is stored locally in your browser&apos;s
            local storage and no data is sent to any server. You can get your
            free API key while following{" "}
            <a
              href="https://www.youtube.com/watch?v=RVGbLSVFtIk"
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-4"
            >
              {" "}
              this tutorial
            </a>
            .
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4">
            <div className="grid gap-3">
              <Label htmlFor="key">API Key</Label>
              <Input id="apikey" name="apikey" />
            </div>
          </div>
        </form>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
          </DialogClose>
          <Button type="submit" onClick={handleUpdate}>
            Update
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
