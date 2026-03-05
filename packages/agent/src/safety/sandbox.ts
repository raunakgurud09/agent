import { exec } from "node:child_process";
import { platform } from "node:os";
import { promisify } from "node:util";

const execAsync = promisify(exec);

export async function runShellCommand(command: string): Promise<{ stdout: string; stderr: string }> {
  const timeoutMs = Number(process.env.AGENT_COMMAND_TIMEOUT_MS ?? 10000);
  const { stdout, stderr } = await execAsync(command, {
    timeout: timeoutMs,
    maxBuffer: 1024 * 1024,
    shell: "/bin/zsh"
  });

  return {
    stdout: stdout?.trim() ?? "",
    stderr: stderr?.trim() ?? ""
  };
}

export async function openUrl(url: string): Promise<void> {
  const safeUrl = JSON.stringify(url);

  if (platform() === "darwin") {
    await execAsync(`open ${safeUrl}`);
    return;
  }

  if (platform() === "win32") {
    await execAsync(`start "" ${safeUrl}`, { shell: "cmd.exe" });
    return;
  }

  await execAsync(`xdg-open ${safeUrl}`);
}
