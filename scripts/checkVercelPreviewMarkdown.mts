import { setTimeout as delay } from "node:timers/promises";

const previewEnvironment = "Preview";
const vercelBotId = 35613825;
const previewUrlPattern = /^https:\/\/flashcards-open-source-app-website-[a-z0-9]{9}\.vercel\.app\/?$/;
const deploymentWaitMs = 10 * 60_000;
const pollIntervalMs = 15_000;
const requestTimeoutMs = 15_000;
const maxRequestAttempts = 3;

interface GitHubActor {
  readonly id: number;
  readonly login: string;
}

interface GitHubDeployment {
  readonly id: number;
  readonly sha: string;
  readonly environment: string;
  readonly production_environment: boolean;
  readonly creator: GitHubActor | null;
}

interface GitHubDeploymentStatus {
  readonly state: string;
  readonly environment: string;
  readonly environment_url: string;
  readonly creator: GitHubActor | null;
}

function isVercelBot(actor: GitHubActor | null): boolean {
  return actor?.id === vercelBotId && actor.login === "vercel[bot]";
}

async function get(
  url: URL,
  headers: HeadersInit,
  label: string,
  deadline: AbortSignal,
): Promise<{ readonly headers: Headers; readonly body: string }> {
  for (let attempt = 1; ; attempt += 1) {
    const response = await fetch(url, {
      method: "GET",
      headers,
      redirect: "manual",
      signal: AbortSignal.any([deadline, AbortSignal.timeout(requestTimeoutMs)]),
    }).catch(() => null);
    const status = response?.status;
    let problem = status === undefined ? "request failed or timed out" : `HTTP ${status}`;
    if (response?.status === 200) {
      const body = await response.text().catch(() => null);
      if (body !== null) {
        return { headers: response.headers, body };
      }
      problem = "an unreadable response body";
    } else if (response?.body) {
      await response.body.cancel().catch(() => {});
    }
    const retryable = status === undefined || status === 200 || status === 429 || status >= 500;
    if (!retryable || attempt === maxRequestAttempts || deadline.aborted) {
      const redirect = status !== undefined && status >= 300 && status < 400;
      throw new Error(`${label} returned ${problem}.${redirect ? " Redirects are refused." : ""}`, { cause: status });
    }
    console.warn(`${label} returned ${problem}. Retrying (attempt ${attempt + 1}/${maxRequestAttempts}).`);
    await delay(2_000, undefined, { signal: deadline });
  }
}

async function getGitHubList<T>(
  url: URL,
  headers: HeadersInit,
  label: string,
  deadline: AbortSignal,
): Promise<{ readonly entries: readonly T[]; readonly hasNextPage: boolean }> {
  const response = await get(url, headers, label, deadline);
  let result: unknown;
  try {
    result = JSON.parse(response.body);
  } catch {
    throw new Error(`${label} returned invalid JSON.`);
  }
  if (!Array.isArray(result) || result.some((entry) => !entry || typeof entry !== "object")) {
    throw new Error(`${label} returned an invalid list.`);
  }
  return { entries: result, hasNextPage: response.headers.get("link")?.includes('rel="next"') === true };
}

async function waitForPreview(repository: string, sha: string, token: string): Promise<URL> {
  const deploymentsUrl = new URL(`https://api.github.com/repos/${repository}/deployments`);
  deploymentsUrl.search = new URLSearchParams({
    sha,
    environment: previewEnvironment,
    per_page: "100",
  }).toString();
  const headers = {
    Accept: "application/vnd.github+json",
    Authorization: `Bearer ${token}`,
    "X-GitHub-Api-Version": "2026-03-10",
  };
  const deadline = AbortSignal.timeout(deploymentWaitMs);
  console.log(`Waiting for a Vercel Preview deployment of PR head ${sha}.`);

  try {
    for (;;) {
      const { entries: deployments, hasNextPage } = await getGitHubList<GitHubDeployment>(
        deploymentsUrl, headers, `GitHub Preview deployments for ${sha}`, deadline,
      );
      if (hasNextPage) {
        throw new Error(`GitHub returned more than 100 Preview deployments for PR head ${sha}. Push a new commit to generate an unambiguous Preview.`);
      }
      const matchingDeployments = deployments.filter((entry) =>
        entry.sha === sha && entry.environment === previewEnvironment &&
        entry.production_environment === false && isVercelBot(entry.creator)
      );
      if (matchingDeployments.length > 1) {
        throw new Error(`Multiple Vercel Preview deployments match PR head ${sha}. Push a new commit to generate an unambiguous Preview.`);
      }
      const [deployment] = matchingDeployments;
      if (deployment) {
        if (!Number.isSafeInteger(deployment.id) || deployment.id <= 0) {
          throw new Error(`GitHub returned an invalid Vercel deployment ID for ${sha}.`);
        }
        const statusesUrl = new URL(`${deploymentsUrl.pathname}/${deployment.id}/statuses?per_page=1`, deploymentsUrl);
        const label = `Vercel Preview deployment ${deployment.id} for ${sha}`;
        const { entries: [status] } = await getGitHubList<GitHubDeploymentStatus>(
          statusesUrl, headers, `GitHub status for ${label}`, deadline,
        );
        if (status) {
          if (status.environment !== previewEnvironment || !isVercelBot(status.creator)) {
            throw new Error(`${label} has an unexpected status environment or creator.`);
          }
          switch (status.state) {
            case "success":
              if (typeof status.environment_url !== "string" || !previewUrlPattern.test(status.environment_url)) {
                throw new Error(`${label} is missing its expected immutable project URL.`);
              }
              console.log(`Found successful ${label}.`);
              return new URL(status.environment_url);
            case "error":
            case "failure":
            case "inactive":
              throw new Error(`${label} is ${status.state}. Inspect the Vercel check for this PR head.`);
            case "queued":
            case "pending":
            case "in_progress":
              break;
            default:
              throw new Error(`${label} has an unexpected status state.`);
          }
        }
      }
      await delay(pollIntervalMs, undefined, { signal: deadline });
    }
  } catch (error) {
    if (deadline.aborted) {
      throw new Error(`No successful Vercel Preview deployment for PR head ${sha} within 10 minutes. Inspect the Vercel check and redeploy this commit if needed.`);
    }
    throw error;
  }
}

async function checkPage(
  origin: URL,
  page: {
    readonly path: string;
    readonly markdownPath: string;
    readonly htmlHeading: RegExp;
    readonly markdownHeading: RegExp;
  },
  bypass: string,
): Promise<void> {
  const { path, markdownPath, htmlHeading, markdownHeading } = page;
  const deadline = AbortSignal.timeout(60_000);
  const url = new URL(path, origin);
  const canonicalUrl = `https://nibomo.com${path}`;
  const htmlBody = await readPreviewBody(url, bypass, deadline, {
    accept: "text/html", mediaType: "text/html", vary: ["accept", "rsc"],
  });
  if (!/^\s*<!doctype html>/i.test(htmlBody) || !/<main\b/i.test(htmlBody) || !htmlHeading.test(htmlBody)) {
    throw new Error(`HTML GET ${path} did not return the expected page heading.`);
  }
  const canonicalLink = htmlBody.match(/<link\b[^>]*\srel="canonical"[^>]*>/i)?.[0];
  if (!canonicalLink?.includes(` href="${canonicalUrl}"`)) {
    throw new Error(`HTML GET ${path} is missing the canonical link to ${canonicalUrl}.`);
  }

  const markdownBody = await readPreviewBody(url, bypass, deadline, {
    accept: "text/markdown", mediaType: "text/markdown", vary: ["accept"],
  });
  if (!markdownHeading.test(markdownBody) || !/^# \S[^\r\n]*\r?\n\s*\S/.test(markdownBody)) {
    throw new Error(`Negotiated Markdown GET ${path} did not return the expected heading and body.`);
  }
  if (!markdownBody.includes(`[View the styled HTML version of this page](<${canonicalUrl}>)`)) {
    throw new Error(`Negotiated Markdown GET ${path} is missing the HTML version link to ${canonicalUrl}.`);
  }

  const directBody = await readPreviewBody(new URL(markdownPath, origin), bypass, deadline, {
    accept: "text/html", mediaType: "text/markdown", vary: ["accept"],
  });
  if (markdownBody !== directBody) {
    throw new Error(`Direct Markdown GET ${markdownPath} differs from negotiated Markdown GET ${path}.`);
  }
  console.log(`Verified HTML and both Markdown responses for ${path}.`);
}

async function readPreviewBody(
  url: URL,
  bypass: string,
  deadline: AbortSignal,
  expected: { readonly accept: string; readonly mediaType: string; readonly vary: readonly string[] },
): Promise<string> {
  const label = `Preview GET ${url.pathname} with Accept: ${expected.accept}`;
  const headers = { Accept: expected.accept, "x-vercel-protection-bypass": bypass };
  const response = await get(url, headers, label, deadline).catch((error: Error) => {
    if (error.cause === 302 || error.cause === 401 || error.cause === 403) {
      throw new Error(`${error.message} Check the VERCEL_PREVIEW_MARKDOWN_BYPASS secret and the preview route.`);
    }
    throw error;
  });
  const contentType = response.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase();
  if (contentType !== expected.mediaType) {
    throw new Error(`${label} did not return Content-Type ${expected.mediaType}.`);
  }
  const vary = response.headers.get("vary")?.toLowerCase().split(",").map((value) => value.trim());
  for (const token of expected.vary) {
    if (!vary?.includes(token)) {
      throw new Error(`${label} is missing ${token} from Vary.`);
    }
  }
  return response.body;
}

async function main(): Promise<void> {
  const { GITHUB_REPOSITORY: repository, GITHUB_TOKEN: token, PR_HEAD_SHA: sha } = process.env;
  const bypass = process.env.VERCEL_PREVIEW_MARKDOWN_BYPASS;
  if (!repository || !token || !sha || !/^[a-f0-9]{40}$/.test(sha)) {
    throw new Error("The preview check requires the Actions repository, GITHUB_TOKEN, and the full PR head SHA.");
  }
  if (!bypass?.trim()) {
    throw new Error("Set the VERCEL_PREVIEW_MARKDOWN_BYPASS repository Actions secret to the project's Vercel Protection Bypass for Automation secret.");
  }

  const origin = await waitForPreview(repository, sha, token);
  await checkPage(origin, {
    path: "/",
    markdownPath: "/.md",
    htmlHeading: /<h1\b[^>]*\bid="home-hero-title"/i,
    markdownHeading: /^# Nibomo\b/,
  }, bypass);
  await checkPage(origin, {
    path: "/docs/getting-started/",
    markdownPath: "/docs/getting-started.md",
    htmlHeading: /<h1\b[^>]*\bid="doc-title"[^>]*>Getting Started<\/h1>/i,
    markdownHeading: /^# Getting Started\r?\n/,
  }, bypass);
}

await main().catch((error: Error) => {
  console.error(error.message);
  process.exitCode = 1;
});
