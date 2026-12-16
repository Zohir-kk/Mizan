import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";
import {
  addFeedbackReply,
  AdminFeedbackReplySchema,
  clearAllUserFeedback,
  deleteUserFeedbackItem,
  getFeedbackReplyEmail,
  getUserFeedbackById,
  listUserFeedback,
  markAllFeedbackRead,
} from "@/lib/feedback";
import { sendFeedbackReplyEmail } from "@/lib/mailer";

export async function GET(req: Request) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { items, configured } = await listUserFeedback();
    const unreadCount = items.filter((item) => !item.read).length;
    return NextResponse.json({ items, unreadCount, configured });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to load user feedback.",
      },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const rawBody = await req.json().catch(() => null);
    const parsed = AdminFeedbackReplySchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            "Please provide a valid reply message.",
        },
        { status: 400 }
      );
    }

    const item = await getUserFeedbackById(parsed.data.id);
    if (!item) {
      return NextResponse.json(
        { error: "Feedback item not found." },
        { status: 404 }
      );
    }

    const recipientEmail = getFeedbackReplyEmail(item);
    if (!recipientEmail && !item.studentEmail) {
      return NextResponse.json(
        {
          error:
            "This feedback has no valid email address to reply to.",
        },
        { status: 400 }
      );
    }

    let emailSent = false;
    let emailWarning: string | undefined;

    if (recipientEmail) {
      try {
        await sendFeedbackReplyEmail({
          toEmail: recipientEmail,
          studentName: item.name,
          originalMessage: item.message,
          replyMessage: parsed.data.message,
          category: item.category,
          locale: item.locale,
        });
        emailSent = true;
      } catch (mailErr) {
        const msg =
          mailErr instanceof Error
            ? mailErr.message
            : "Failed to send email reply.";
        if (!item.studentEmail) {
          return NextResponse.json({ error: msg }, { status: 502 });
        }
        emailWarning = msg;
      }
    }

    const updated = await addFeedbackReply({
      id: item.id,
      message: parsed.data.message,
      emailedTo: emailSent ? recipientEmail : null,
    });

    if (!updated) {
      return NextResponse.json(
        { error: "Feedback item could not be updated." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      ok: true,
      item: updated,
      emailSent,
      emailedTo: emailSent ? recipientEmail : null,
      warning: emailWarning,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to send reply.",
      },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await markAllFeedbackRead();
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to mark feedback as read.",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const url = new URL(req.url);
    const id = url.searchParams.get("id")?.trim();
    if (id) {
      await deleteUserFeedbackItem(id);
    } else {
      await clearAllUserFeedback();
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to delete feedback.",
      },
      { status: 500 }
    );
  }
}
