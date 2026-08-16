import { NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import User from "@/models/User";

/** Regenerates the user's extension token (invalidates any previously connected extension). */
export async function POST() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await connectDB();
  const user = await User.findByIdAndUpdate(
    session.userId,
    { extensionToken: nanoid(40) },
    { new: true }
  );
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  return NextResponse.json({ extensionToken: user.extensionToken });
}
