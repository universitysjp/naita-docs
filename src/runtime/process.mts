export interface ProcessResult {
  success: boolean;
  stdout: string;
  stderr: string;
}

export const runSync = (command: string[], cwd: string): ProcessResult => {
  const result = Bun.spawnSync({
    cmd: command,
    cwd,
    stderr: "pipe",
    stdout: "pipe",
  });
  return {
    stderr: result.stderr.toString(),
    stdout: result.stdout.toString(),
    success: result.success,
  };
};

export const run = async (
  command: string[],
  cwd: string,
  input = "",
  timeoutMs = 180_000,
  options: { windowsVerbatimArguments?: boolean } = {}
): Promise<ProcessResult> => {
  let child: ReturnType<typeof Bun.spawn<"pipe", "pipe", "pipe">>;
  try {
    child = Bun.spawn({
      cmd: command,
      cwd,
      stderr: "pipe",
      stdin: "pipe",
      stdout: "pipe",
      windowsHide: true,
      ...options,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const code =
      error instanceof Error && "code" in error ? String(error.code) : "";
    return { stderr: `${code}: ${message}`, stdout: "", success: false };
  }
  const timer = setTimeout(() => child.kill(), timeoutMs);
  if (input) {
    child.stdin.write(input);
  }
  child.stdin.end();
  const [stdout, stderr, code] = await Promise.all([
    new Response(child.stdout).text(),
    new Response(child.stderr).text(),
    child.exited,
  ]);
  clearTimeout(timer);
  return { stderr, stdout, success: code === 0 };
};
