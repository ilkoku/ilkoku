import { closedPeriod, lastClosedDay, lastClosedWeek } from "@/lib/days";
import { archiveDayClose } from "@/server/admin/day-close-archive";
import { checkEmails, checkSources } from "@/server/admin/email-operations";
import { collectDueLists } from "@/server/book-index/collect";
import { publishDueDrafts } from "@/server/content/publish";
import { isScheduler } from "@/server/scheduler";
import { sendWeeklySummaries } from "@/server/summaries/weekly";
import { sendWriterSummaries } from "@/server/summaries/writer-daily";

export const maxDuration = 300;

class JobError extends Error {
  constructor(
    code: string,
    readonly status: number,
  ) {
    super(code);
  }
}

/** Adresteki `gun`, yoksa bitmiş son dönem. */
function readPeriod(request: Request, latest: (now: Date) => string, length?: number) {
  const now = new Date();
  const day = new URL(request.url).searchParams.get("gun") ?? latest(now);
  const period = closedPeriod(day, now, length);
  if (!period) throw new JobError("INVALID_DAY", 400);
  return { day, period };
}

const jobs: Record<string, (request: Request) => Promise<object>> = {
  "book-index": async () => {
    const counts = await collectDueLists();
    if (!counts) throw new JobError("BUSY", 409);
    return counts;
  },
  "content-schedule": () => publishDueDrafts(),
  "email-operations": async (request) => {
    const header = request.headers.get("x-ilkoku-scheduler");
    const counts = await checkEmails(checkSources.find((source) => source === header) ?? "github");
    if (!counts) throw new JobError("BUSY", 409);
    return counts;
  },
  "writer-daily-summary": (request) => {
    const { day, period } = readPeriod(request, lastClosedDay);
    return sendWriterSummaries(day, period).then((counts) => ({ day, ...counts }));
  },
  "weekly-discovery-summary": (request) => {
    const { day, period } = readPeriod(request, lastClosedWeek, 7);
    if (lastClosedWeek(new Date(period.end.getTime() + 1)) !== day) throw new JobError("NOT_A_MONDAY", 400);
    return sendWeeklySummaries(day, period).then((counts) => ({ day, ...counts }));
  },
  "day-close": async (request) => {
    const { day, period } = readPeriod(request, lastClosedDay);
    const result = await archiveDayClose(day, period);
    if (result === "changed" || result === "too-many-records") throw new JobError(result.toUpperCase(), 409);
    if (result === "not-configured") throw new JobError("NOT_CONFIGURED", 503);
    return { day, result };
  },
};

/** Zamanlanmış işler. Zamanlayıcı `Authorization: Bearer <EMAIL_OPERATIONS_SECRET>` ile POST yollar. */
export async function POST(request: Request, { params }: { params: Promise<{ job: string }> }) {
  if (!isScheduler(request)) return Response.json({ ok: false, error: "UNAUTHORIZED" }, { status: 401 });

  const { job } = await params;
  const run = Object.hasOwn(jobs, job) ? jobs[job] : null;
  if (!run) return Response.json({ ok: false, error: "UNKNOWN_JOB" }, { status: 404 });

  try {
    return Response.json({ ok: true, ...(await run(request)) });
  } catch (error) {
    if (error instanceof JobError) return Response.json({ ok: false, error: error.message }, { status: error.status });
    console.error(`Zamanlanmış iş tamamlanamadı (${job}):`, error);
    return Response.json({ ok: false, error: "FAILED" }, { status: 500 });
  }
}
