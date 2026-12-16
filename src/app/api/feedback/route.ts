import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";
import {
  addFeedbackReply,
  extractValidEmail,
  FeedbackSubmissionSchema,
  getUserFeedbackById,
  listFeedbackForStudentEmail,
  markStudentRepliesRead,
  saveUserFeedback,
  StudentFeedbackReplySchema,
} from "@/lib/feedback";
import { sendStudentReplyAlert, sendUserFeedbackAlert } from "@/lib/mailer";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { getTrialSessionFromRequest } from "@/lib/trials";

export async function GET(req: Request) {
  try {
    const trial = await getTrialSessionFromRequest(req).catch(() => null);
    if (!trial?.boundEmail) {
      return NextResponse.json({
        items: [],
        unreadRepliesCount: 0,
        loggedInEmail: null,
      });
    }

    const items = await listFeedbackForStudentEmail(trial.boundEmail);
    const unreadRepliesCount = items.reduce(
      (sum, item) =>
        sum +
        (item.replies?.filter(
          (reply) => (reply.sender ?? "admin") === "admin" && !reply.readByStudent
        ).length ?? 0),
      0
    );

    return NextResponse.json({
      items,
      unreadRepliesCount,
      loggedInEmail: trial.boundEmail,
    });
  } catch (err) {
    console.error("[/api/feedback] GET error:", err);
    return NextResponse.json({
      items: [],
      unreadRepliesCount: 0,
      loggedInEmail: null,
    });
  }
}

export async function PATCH(req: Request) {
  try {
    const trial = await getTrialSessionFromRequest(req).catch(() => null);
    if (!trial?.boundEmail) {
      return NextResponse.json({ ok: true });
    }
    await markStudentRepliesRead(trial.boundEmail);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[/api/feedback] PATCH error:", err);
    return NextResponse.json(
      { error: "Failed to mark replies as read." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const rawBody = await req.json().catch(() => null);
    const parsed = FeedbackSubmissionSchema.safeParse(rawBody);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            "Please provide valid feedback before submitting.",
        },
        { status: 400 }
      );
    }

    const ip = getClientIp(req);
    const isUnlimited = isAdminRequest(req);
    const rate = await checkRateLimit("feedback", ip, isUnlimited);

    if (!rate.success) {
      return NextResponse.json(
        {
          error:
            "You have sent several feedback messages recently. Please wait a bit before sending another.",
        },
        { status: 429 }
      );
    }

    const trial = await getTrialSessionFromRequest(req).catch(() => null);
    const { item, storedIn } = await saveUserFeedback(parsed.data, {
      studentEmail: trial?.boundEmail ?? null,
    });

    let emailSent = false;
    try {
      const mailResult = await sendUserFeedbackAlert(item);
      emailSent = mailResult.sentVia === "smtp";
    } catch (mailErr) {
      console.error("[/api/feedback] email alert error:", mailErr);
    }

    if (storedIn === "email_only" && !emailSent) {
      return NextResponse.json(
        {
          error:
            "Feedback storage is not configured on this server (missing Redis or SMTP).",
        },
        { status: 503 }
      );
    }

    return NextResponse.json({ ok: true, id: item.id, item }, { status: 201 });
  } catch (err) {
    console.error("[/api/feedback] error:", err);
    return NextResponse.json(
      { error: "Failed to submit feedback. Please try again." },
      { status: 500 }
    );
  }
}

export async function PUT(req: Request) {
  try {
    const trial = await getTrialSessionFromRequest(req).catch(() => null);
    const verifiedEmail = extractValidEmail(trial?.boundEmail);
    if (!verifiedEmail) {
      return NextResponse.json(
        { error: "Please sign in with your trial email to reply." },
        { status: 401 }
      );
    }

    const rawBody = await req.json().catch(() => null);
    const parsed = StudentFeedbackReplySchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            "Please write a valid reply before sending.",
        },
        { status: 400 }
      );
    }

    const ip = getClientIp(req);
    const isUnlimited = isAdminRequest(req);
    const rate = await checkRateLimit("feedback", ip, isUnlimited);
    if (!rate.success) {
      return NextResponse.json(
        {
          error:
            "You have sent several messages recently. Please wait a bit before sending another.",
        },
        { status: 429 }
      );
    }

    const existing = await getUserFeedbackById(parsed.data.id);
    if (
      !existing ||
      extractValidEmail(existing.studentEmail) !== verifiedEmail
    ) {
      return NextResponse.json(
        { error: "Feedback thread not found." },
        { status: 404 }
      );
    }

    const updated = await addFeedbackReply({
      id: existing.id,
      message: parsed.data.message,
      sender: "student",
    });
    if (!updated) {
      return NextResponse.json(
        { error: "Could not save your reply." },
        { status: 500 }
      );
    }

    try {
      await sendStudentReplyAlert({
        item: updated,
        replyMessage: parsed.data.message,
      });
    } catch (mailErr) {
      console.error("[/api/feedback] student reply alert error:", mailErr);
    }

    return NextResponse.json({ ok: true, item: updated });
  } catch (err) {
    console.error("[/api/feedback] PUT error:", err);
    return NextResponse.json(
      { error: "Failed to send reply. Please try again." },
      { status: 500 }
    );
  }
}
