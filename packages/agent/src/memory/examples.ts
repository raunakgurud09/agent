export type IntentExample = {
  id: string;
  name: string;
  description: string;
  actionType: "open_url" | "run_shell" | "respond";
  utterances: string[];
};

export const intentExamples: IntentExample[] = [
  {
    id: "open_docs",
    name: "Open documentation page",
    description: "Open a website URL in the default browser",
    actionType: "open_url",
    utterances: [
      "open the docs website",
      "launch this url in my browser",
      "go to https://example.com",
      "take me to a webpage"
    ]
  },
  {
    id: "run_command",
    name: "Run a terminal command",
    description: "Execute a shell command on the local machine",
    actionType: "run_shell",
    utterances: [
      "run this command",
      "execute ls in terminal",
      "start a shell command for me",
      "launch npm test"
    ]
  },
  {
    id: "general_reply",
    name: "Reply in text",
    description: "No machine action needed; reply with guidance only",
    actionType: "respond",
    utterances: [
      "explain how this works",
      "what can you do",
      "help me understand",
      "just answer in text"
    ]
  }
];
